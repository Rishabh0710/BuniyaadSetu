using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using BuniyaadSetu.Models;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace BuniyaadSetu.Services
{
    public interface IContractorService
    {
        Task<ContractorDashboardDto> GetContractorDashboardAsync(int userId);
        Task<List<ContractorProfileDto>> GetNearbyContractorsAsync(int locationId, string? specialization);
        Task<ContractorBidDto?> SubmitBidAsync(int contractorProfileId, SubmitBidRequest request);
        Task<ContractorProfileDto?> GetContractorProfileAsync(int contractorProfileId);
        Task<List<MyBidDto>> GetMyBidsAsync(int userId);
    }

    public class ContractorService : IContractorService
    {
        private readonly string _connectionString;

        public ContractorService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        public async Task<ContractorDashboardDto> GetContractorDashboardAsync(int userId)
        {
            var dashboard = new ContractorDashboardDto
            {
                RecentProjects = new List<HomeownerProjectDto>()
            };

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_GetContractorDashboard", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@UserId", userId);

                using var reader = await cmd.ExecuteReaderAsync();

                // Result set 1: contractor profile (single row)
                if (await reader.ReadAsync())
                {
                    if (HasColumn(reader, "AverageRating"))
                        dashboard.AverageRating = reader["AverageRating"] != DBNull.Value ? Convert.ToDecimal(reader["AverageRating"]) : 0;
                    if (HasColumn(reader, "TotalProjectsCompleted"))
                        dashboard.CompletedProjectsCount = reader["TotalProjectsCompleted"] != DBNull.Value ? Convert.ToInt32(reader["TotalProjectsCompleted"]) : 0;
                }

                // Result set 2: active contracts count
                if (await reader.NextResultAsync() && await reader.ReadAsync())
                {
                    if (HasColumn(reader, "ActiveContracts"))
                        dashboard.ActiveProjectsCount = reader["ActiveContracts"] != DBNull.Value ? Convert.ToInt32(reader["ActiveContracts"]) : 0;
                }

                // Result set 3: pending bids count
                if (await reader.NextResultAsync() && await reader.ReadAsync())
                {
                    if (HasColumn(reader, "PendingBids"))
                        dashboard.PendingBidsCount = reader["PendingBids"] != DBNull.Value ? Convert.ToInt32(reader["PendingBids"]) : 0;
                }

                // Result set 4: open projects near contractor (jobs to bid on)
                if (await reader.NextResultAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        dashboard.RecentProjects.Add(MapProject(reader));
                    }
                }
            }
            catch
            {
                // Return empty dashboard on error
            }

            return dashboard;
        }

        public async Task<List<ContractorProfileDto>> GetNearbyContractorsAsync(int locationId, string? specialization)
        {
            var contractors = new List<ContractorProfileDto>();

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                // Return all available contractors — don't filter by exact locationId
                // so the homeowner can see everyone registered on the platform
                using var cmd = new SqlCommand(
                    "SELECT cp.ContractorProfileId, cp.UserId, cp.SpecializationType, cp.YearsOfExperience, " +
                    "cp.LocationId, cp.ServiceRadius, cp.RatePerSquareFeet, cp.AverageRating, " +
                    "cp.TotalProjectsCompleted, cp.IsAvailable, " +
                    "u.FullName, u.PhoneNumber, u.ProfilePictureUrl, " +
                    "l.AreaName, l.CityName " +
                    "FROM ContractorProfiles cp " +
                    "INNER JOIN Users u ON cp.UserId = u.UserId " +
                    "LEFT JOIN Locations l ON cp.LocationId = l.LocationId " +
                    "WHERE u.IsActive = 1 " +
                    "AND (@Specialization IS NULL OR cp.SpecializationType = @Specialization) " +
                    "ORDER BY cp.AverageRating DESC, cp.TotalProjectsCompleted DESC",
                    conn);

                cmd.Parameters.AddWithValue("@Specialization", (object?)specialization ?? DBNull.Value);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    contractors.Add(MapContractorProfileFull(reader));
                }
            }
            catch
            {
                // Return empty list on error
            }

            return contractors;
        }

        public async Task<ContractorBidDto?> SubmitBidAsync(int contractorProfileId, SubmitBidRequest request)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                // Look up ContractorProfileId from UserId if needed
                int cpId = contractorProfileId;
                using var lookupCmd = new SqlCommand(
                    "SELECT ContractorProfileId FROM ContractorProfiles WHERE UserId = @UserId", conn);
                lookupCmd.Parameters.AddWithValue("@UserId", contractorProfileId);
                var result = await lookupCmd.ExecuteScalarAsync();
                if (result != null && result != DBNull.Value)
                    cpId = Convert.ToInt32(result);

                using var cmd = new SqlCommand("sp_SubmitBid", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@ContractorProfileId", cpId);
                cmd.Parameters.AddWithValue("@ProjectId", request.ProjectId);
                cmd.Parameters.AddWithValue("@QuotedPricePerSquareFeet", request.QuotedPricePerSquareFeet);
                cmd.Parameters.AddWithValue("@BidType", "WithMaterial");
                cmd.Parameters.AddWithValue("@EstimatedDurationDays", request.EstimatedDurationDays);
                cmd.Parameters.AddWithValue("@BidDescription", (object?)request.BidDescription ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@CompletionDeadline", request.CompletionDeadline);

                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    return new ContractorBidDto
                    {
                        BidId = reader["BidId"] != DBNull.Value ? Convert.ToInt32(reader["BidId"]) : 0,
                        ProjectId = request.ProjectId,
                        ContractorProfileId = cpId,
                        QuotedPricePerSquareFeet = request.QuotedPricePerSquareFeet,
                        TotalEstimatedCost = reader["TotalCost"] != DBNull.Value ? Convert.ToDecimal(reader["TotalCost"]) : 0,
                        Status = "Pending",
                        BidDate = DateTime.UtcNow,
                        CompletionDeadline = request.CompletionDeadline
                    };
                }
            }
            catch
            {
                // fall through
            }

            return null;
        }

        public async Task<List<MyBidDto>> GetMyBidsAsync(int userId)
        {
            var bids = new List<MyBidDto>();

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                int cpId = userId;
                using (var lookup = new SqlCommand(
                    "SELECT ContractorProfileId FROM ContractorProfiles WHERE UserId = @UserId", conn))
                {
                    lookup.Parameters.AddWithValue("@UserId", userId);
                    var r = await lookup.ExecuteScalarAsync();
                    if (r != null && r != DBNull.Value) cpId = Convert.ToInt32(r);
                }

                using var cmd = new SqlCommand(
                    "SELECT cb.BidId, cb.ProjectId, hp.ProjectTitle, hp.ProjectType, hp.SquareFeet, " +
                    "cb.QuotedPricePerSquareFeet, cb.TotalEstimatedCost, cb.EstimatedDurationDays, " +
                    "cb.BidDescription, cb.Status, cb.BidDate, cb.CompletionDeadline " +
                    "FROM ContractorBids cb " +
                    "INNER JOIN HomeownerProjects hp ON cb.ProjectId = hp.ProjectId " +
                    "WHERE cb.ContractorProfileId = @CpId " +
                    "ORDER BY cb.BidDate DESC", conn);
                cmd.Parameters.AddWithValue("@CpId", cpId);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    bids.Add(new MyBidDto
                    {
                        BidId = Convert.ToInt32(reader["BidId"]),
                        ProjectId = Convert.ToInt32(reader["ProjectId"]),
                        ProjectTitle = reader["ProjectTitle"]?.ToString() ?? "",
                        ProjectType = reader["ProjectType"]?.ToString() ?? "",
                        SquareFeet = reader["SquareFeet"] != DBNull.Value ? Convert.ToInt32(reader["SquareFeet"]) : 0,
                        QuotedPricePerSquareFeet = Convert.ToDecimal(reader["QuotedPricePerSquareFeet"]),
                        TotalEstimatedCost = Convert.ToDecimal(reader["TotalEstimatedCost"]),
                        EstimatedDurationDays = reader["EstimatedDurationDays"] != DBNull.Value ? Convert.ToInt32(reader["EstimatedDurationDays"]) : 0,
                        BidDescription = reader["BidDescription"]?.ToString(),
                        Status = reader["Status"]?.ToString() ?? "Pending",
                        BidDate = Convert.ToDateTime(reader["BidDate"]),
                        CompletionDeadline = reader["CompletionDeadline"] != DBNull.Value ? Convert.ToDateTime(reader["CompletionDeadline"]) : (DateTime?)null
                    });
                }
            }
            catch
            {
                // Return empty list on error
            }

            return bids;
        }

        public async Task<ContractorProfileDto?> GetContractorProfileAsync(int contractorProfileId)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_GetContractorProfile", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@ContractorProfileId", contractorProfileId);

                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    return MapContractorProfile(reader);
                }
            }
            catch
            {
                // fall through
            }

            return null;
        }

        private static ContractorProfileDto MapContractorProfileFull(SqlDataReader reader)
        {
            var dto = MapContractorProfile(reader);
            // Augment with joined columns from Users and Locations
            dto.User = new UserDto
            {
                FullName = HasColumn(reader, "FullName") ? reader["FullName"]?.ToString() : null,
                PhoneNumber = HasColumn(reader, "PhoneNumber") ? reader["PhoneNumber"]?.ToString() : null,
                ProfilePictureUrl = HasColumn(reader, "ProfilePictureUrl") ? reader["ProfilePictureUrl"]?.ToString() : null,
            };
            dto.Location = new LocationDto
            {
                AreaName = HasColumn(reader, "AreaName") ? reader["AreaName"]?.ToString() ?? "" : "",
                CityName = HasColumn(reader, "CityName") ? reader["CityName"]?.ToString() ?? "" : "",
            };
            return dto;
        }

        private static ContractorProfileDto MapContractorProfile(SqlDataReader reader)
        {
            return new ContractorProfileDto
            {
                ContractorProfileId = HasColumn(reader, "ContractorProfileId") && reader["ContractorProfileId"] != DBNull.Value ? Convert.ToInt32(reader["ContractorProfileId"]) : 0,
                UserId = HasColumn(reader, "UserId") && reader["UserId"] != DBNull.Value ? Convert.ToInt32(reader["UserId"]) : 0,
                SpecializationType = HasColumn(reader, "SpecializationType") ? reader["SpecializationType"]?.ToString() : null,
                YearsOfExperience = HasColumn(reader, "YearsOfExperience") && reader["YearsOfExperience"] != DBNull.Value ? Convert.ToInt32(reader["YearsOfExperience"]) : 0,
                LocationId = HasColumn(reader, "LocationId") && reader["LocationId"] != DBNull.Value ? Convert.ToInt32(reader["LocationId"]) : 0,
                ServiceRadius = HasColumn(reader, "ServiceRadius") && reader["ServiceRadius"] != DBNull.Value ? Convert.ToInt32(reader["ServiceRadius"]) : 0,
                RatePerSquareFeet = HasColumn(reader, "RatePerSquareFeet") && reader["RatePerSquareFeet"] != DBNull.Value ? Convert.ToDecimal(reader["RatePerSquareFeet"]) : 0,
                CertificateOrLicense = HasColumn(reader, "CertificateOrLicense") ? reader["CertificateOrLicense"]?.ToString() : null,
                AverageRating = HasColumn(reader, "AverageRating") && reader["AverageRating"] != DBNull.Value ? Convert.ToDecimal(reader["AverageRating"]) : 0,
                TotalProjectsCompleted = HasColumn(reader, "TotalProjectsCompleted") && reader["TotalProjectsCompleted"] != DBNull.Value ? Convert.ToInt32(reader["TotalProjectsCompleted"]) : 0,
                IsAvailable = HasColumn(reader, "IsAvailable") && reader["IsAvailable"] != DBNull.Value && Convert.ToBoolean(reader["IsAvailable"])
            };
        }

        private static ContractorBidDto MapBid(SqlDataReader reader)
        {
            return new ContractorBidDto
            {
                BidId = HasColumn(reader, "BidId") && reader["BidId"] != DBNull.Value ? Convert.ToInt32(reader["BidId"]) : 0,
                ProjectId = HasColumn(reader, "ProjectId") && reader["ProjectId"] != DBNull.Value ? Convert.ToInt32(reader["ProjectId"]) : 0,
                ContractorProfileId = HasColumn(reader, "ContractorProfileId") && reader["ContractorProfileId"] != DBNull.Value ? Convert.ToInt32(reader["ContractorProfileId"]) : 0,
                QuotedPricePerSquareFeet = HasColumn(reader, "QuotedPricePerSquareFeet") && reader["QuotedPricePerSquareFeet"] != DBNull.Value ? Convert.ToDecimal(reader["QuotedPricePerSquareFeet"]) : 0,
                TotalEstimatedCost = HasColumn(reader, "TotalEstimatedCost") && reader["TotalEstimatedCost"] != DBNull.Value ? Convert.ToDecimal(reader["TotalEstimatedCost"]) : 0,
                EstimatedDurationDays = HasColumn(reader, "EstimatedDurationDays") && reader["EstimatedDurationDays"] != DBNull.Value ? Convert.ToInt32(reader["EstimatedDurationDays"]) : 0,
                BidDescription = HasColumn(reader, "BidDescription") ? reader["BidDescription"]?.ToString() : null,
                CompletionDeadline = HasColumn(reader, "CompletionDeadline") && reader["CompletionDeadline"] != DBNull.Value ? Convert.ToDateTime(reader["CompletionDeadline"]) : DateTime.UtcNow.AddDays(90),
                Status = HasColumn(reader, "Status") ? reader["Status"]?.ToString() ?? "Pending" : "Pending",
                BidDate = HasColumn(reader, "BidDate") && reader["BidDate"] != DBNull.Value ? Convert.ToDateTime(reader["BidDate"]) : DateTime.UtcNow
            };
        }

        private static HomeownerProjectDto MapProject(SqlDataReader reader)
        {
            return new HomeownerProjectDto
            {
                ProjectId = HasColumn(reader, "ProjectId") && reader["ProjectId"] != DBNull.Value ? Convert.ToInt32(reader["ProjectId"]) : 0,
                UserId = HasColumn(reader, "UserId") && reader["UserId"] != DBNull.Value ? Convert.ToInt32(reader["UserId"]) : 0,
                ProjectTitle = HasColumn(reader, "ProjectTitle") ? reader["ProjectTitle"]?.ToString() : null,
                ProjectDescription = HasColumn(reader, "ProjectDescription") ? reader["ProjectDescription"]?.ToString() : null,
                LocationId = HasColumn(reader, "LocationId") && reader["LocationId"] != DBNull.Value ? Convert.ToInt32(reader["LocationId"]) : 0,
                SquareFeet = HasColumn(reader, "SquareFeet") && reader["SquareFeet"] != DBNull.Value ? Convert.ToInt32(reader["SquareFeet"]) : 0,
                ProjectType = HasColumn(reader, "ProjectType") ? reader["ProjectType"]?.ToString() : null,
                BudgetRange = HasColumn(reader, "BudgetRange") ? reader["BudgetRange"]?.ToString() : null,
                EstimatedDuration = HasColumn(reader, "EstimatedDuration") ? reader["EstimatedDuration"]?.ToString() : null,
                Status = HasColumn(reader, "Status") ? reader["Status"]?.ToString() ?? "Open" : "Open",
                BidsCount = (HasColumn(reader, "BidsCount") || HasColumn(reader, "TotalBids"))
                    ? (HasColumn(reader, "BidsCount") && reader["BidsCount"] != DBNull.Value
                        ? Convert.ToInt32(reader["BidsCount"])
                        : HasColumn(reader, "TotalBids") && reader["TotalBids"] != DBNull.Value
                            ? Convert.ToInt32(reader["TotalBids"]) : 0)
                    : 0,
                CreatedDate = HasColumn(reader, "CreatedDate") && reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : DateTime.UtcNow,
                AreaName = HasColumn(reader, "AreaName") ? reader["AreaName"]?.ToString() : null,
                CityName = HasColumn(reader, "CityName") ? reader["CityName"]?.ToString() : null
            };
        }

        private static bool HasColumn(SqlDataReader reader, string columnName)
        {
            for (int i = 0; i < reader.FieldCount; i++)
            {
                if (reader.GetName(i).Equals(columnName, StringComparison.OrdinalIgnoreCase))
                    return true;
            }
            return false;
        }
    }
}
