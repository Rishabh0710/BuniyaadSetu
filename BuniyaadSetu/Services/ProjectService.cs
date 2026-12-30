using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using BuniyaadSetu.Models;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace BuniyaadSetu.Services
{
    public interface IProjectService
    {
        Task<HomeownerDashboardDto> GetHomeownerDashboardAsync(int userId);
        Task<HomeownerProjectDto?> CreateProjectAsync(int userId, CreateProjectRequest request);
        Task<HomeownerProjectDto?> GetProjectWithBidsAsync(int projectId);
        Task<PaginatedResponse<HomeownerProjectDto>> SearchProjectsAsync(SearchProjectsRequest request);
        Task<bool> AcceptBidAsync(int projectId, int userId, int bidId, DateTime startDate, DateTime expectedEndDate);
    }

    public class ProjectService : IProjectService
    {
        private readonly string _connectionString;

        public ProjectService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        public async Task<HomeownerDashboardDto> GetHomeownerDashboardAsync(int userId)
        {
            var dashboard = new HomeownerDashboardDto
            {
                ActiveProjects = new List<HomeownerProjectDto>(),
                CompletedProjectsCount = 0,
                TotalSpent = 0,
                TotalContractorsHired = 0
            };

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_GetHomeownerDashboard", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@UserId", userId);

                using var reader = await cmd.ExecuteReaderAsync();

                // First result set: projects
                while (await reader.ReadAsync())
                {
                    dashboard.ActiveProjects.Add(MapProject(reader));
                }

                // Second result set: summary stats
                if (await reader.NextResultAsync() && await reader.ReadAsync())
                {
                    if (HasColumn(reader, "CompletedProjectsCount"))
                        dashboard.CompletedProjectsCount = reader["CompletedProjectsCount"] != DBNull.Value ? Convert.ToInt32(reader["CompletedProjectsCount"]) : 0;
                    if (HasColumn(reader, "TotalSpent"))
                        dashboard.TotalSpent = reader["TotalSpent"] != DBNull.Value ? Convert.ToDecimal(reader["TotalSpent"]) : 0;
                    if (HasColumn(reader, "TotalContractorsHired"))
                        dashboard.TotalContractorsHired = reader["TotalContractorsHired"] != DBNull.Value ? Convert.ToInt32(reader["TotalContractorsHired"]) : 0;
                }
            }
            catch
            {
                // Return empty dashboard on error
            }

            return dashboard;
        }

        public async Task<HomeownerProjectDto?> CreateProjectAsync(int userId, CreateProjectRequest request)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_CreateProject", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@UserId", userId);
                cmd.Parameters.AddWithValue("@ProjectTitle", (object?)request.ProjectTitle ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ProjectDescription", (object?)request.ProjectDescription ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@LocationId", request.LocationId);
                cmd.Parameters.AddWithValue("@SquareFeet", request.SquareFeet);
                cmd.Parameters.AddWithValue("@ProjectType", (object?)request.ProjectType ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@BudgetRange", (object?)request.BudgetRange ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@EstimatedDuration", (object?)request.EstimatedDuration ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ProjectPhotos", (object?)request.ProjectPhotos ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Latitude", (object?)request.Latitude ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Longitude", (object?)request.Longitude ?? DBNull.Value);

                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    return MapProject(reader);
                }
            }
            catch
            {
                // fall through
            }

            return null;
        }

        public async Task<HomeownerProjectDto?> GetProjectWithBidsAsync(int projectId)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_GetProjectWithBids", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@ProjectId", projectId);

                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    var project = MapProject(reader);
                    project.Bids = new List<ProjectBidDto>();

                    // Second result set: bids on this project
                    if (await reader.NextResultAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            project.Bids.Add(new ProjectBidDto
                            {
                                BidId = Convert.ToInt32(reader["BidId"]),
                                QuotedPricePerSquareFeet = Convert.ToDecimal(reader["QuotedPricePerSquareFeet"]),
                                TotalEstimatedCost = Convert.ToDecimal(reader["TotalEstimatedCost"]),
                                BidType = reader["BidType"]?.ToString() ?? "",
                                EstimatedDurationDays = reader["EstimatedDurationDays"] != DBNull.Value ? Convert.ToInt32(reader["EstimatedDurationDays"]) : 0,
                                BidDescription = reader["BidDescription"]?.ToString(),
                                Status = reader["Status"]?.ToString() ?? "Pending",
                                BidDate = reader["BidDate"] != DBNull.Value ? Convert.ToDateTime(reader["BidDate"]) : DateTime.UtcNow,
                                ContractorName = reader["ContractorName"]?.ToString(),
                                PhoneNumber = reader["PhoneNumber"]?.ToString(),
                                ProfilePictureUrl = reader["ProfilePictureUrl"]?.ToString(),
                                SpecializationType = reader["SpecializationType"]?.ToString(),
                                YearsOfExperience = reader["YearsOfExperience"] != DBNull.Value ? Convert.ToInt32(reader["YearsOfExperience"]) : 0,
                                AverageRating = reader["AverageRating"] != DBNull.Value ? Convert.ToDecimal(reader["AverageRating"]) : 0
                            });
                        }
                    }

                    return project;
                }
            }
            catch
            {
                // fall through
            }

            return null;
        }

        public async Task<bool> AcceptBidAsync(int projectId, int userId, int bidId, DateTime startDate, DateTime expectedEndDate)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                // Only the project owner can accept a bid
                using (var own = new SqlCommand(
                    "SELECT COUNT(1) FROM HomeownerProjects WHERE ProjectId = @Pid AND UserId = @Uid", conn))
                {
                    own.Parameters.AddWithValue("@Pid", projectId);
                    own.Parameters.AddWithValue("@Uid", userId);
                    int owns = (int)(await own.ExecuteScalarAsync() ?? 0);
                    if (owns == 0) return false;
                }

                // Bid must belong to this project and still be pending
                using (var bidCheck = new SqlCommand(
                    "SELECT COUNT(1) FROM ContractorBids WHERE BidId = @BidId AND ProjectId = @Pid AND Status = 'Pending'", conn))
                {
                    bidCheck.Parameters.AddWithValue("@BidId", bidId);
                    bidCheck.Parameters.AddWithValue("@Pid", projectId);
                    int valid = (int)(await bidCheck.ExecuteScalarAsync() ?? 0);
                    if (valid == 0) return false;
                }

                if (startDate == default) startDate = DateTime.Today;
                if (expectedEndDate == default) expectedEndDate = DateTime.Today.AddDays(90);

                using var cmd = new SqlCommand("sp_AcceptBidAndCreateContract", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@BidId", bidId);
                cmd.Parameters.AddWithValue("@StartDate", startDate.Date);
                cmd.Parameters.AddWithValue("@ExpectedEndDate", expectedEndDate.Date);

                var contractId = await cmd.ExecuteScalarAsync();
                return contractId != null && contractId != DBNull.Value && Convert.ToInt32(contractId) > 0;
            }
            catch
            {
                return false;
            }
        }

        public async Task<PaginatedResponse<HomeownerProjectDto>> SearchProjectsAsync(SearchProjectsRequest request)
        {
            var result = new PaginatedResponse<HomeownerProjectDto>
            {
                Data = new List<HomeownerProjectDto>(),
                Success = true,
                PageNumber = request.PageNumber,
                PageSize = request.PageSize,
                TotalCount = 0
            };

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_SearchProjects", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@LocationId", (object?)request.LocationId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ProjectType", (object?)request.ProjectType ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@MinSquareFeet", (object?)request.MinSquareFeet ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@MaxSquareFeet", (object?)request.MaxSquareFeet ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@PageNumber", request.PageNumber);
                cmd.Parameters.AddWithValue("@PageSize", request.PageSize);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    result.Data.Add(MapProject(reader));
                }

                if (await reader.NextResultAsync() && await reader.ReadAsync())
                {
                    if (HasColumn(reader, "TotalCount"))
                        result.TotalCount = Convert.ToInt32(reader["TotalCount"]);
                }
            }
            catch
            {
                result.Success = false;
            }

            return result;
        }

        private static HomeownerProjectDto MapProject(SqlDataReader reader)
        {
            var project = new HomeownerProjectDto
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
                ProjectPhotos = HasColumn(reader, "ProjectPhotos") ? reader["ProjectPhotos"]?.ToString() : null,
                Latitude = HasColumn(reader, "Latitude") && reader["Latitude"] != DBNull.Value ? Convert.ToDecimal(reader["Latitude"]) : 0,
                Longitude = HasColumn(reader, "Longitude") && reader["Longitude"] != DBNull.Value ? Convert.ToDecimal(reader["Longitude"]) : 0,
                Status = HasColumn(reader, "Status") ? reader["Status"]?.ToString() ?? "Open" : "Open",
                BidsCount = HasColumn(reader, "BidsCount") && reader["BidsCount"] != DBNull.Value ? Convert.ToInt32(reader["BidsCount"]) : 0,
                CreatedDate = HasColumn(reader, "CreatedDate") && reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : DateTime.UtcNow,
                HomeownerName = HasColumn(reader, "HomeownerName") ? reader["HomeownerName"]?.ToString() : null,
                PhoneNumber = HasColumn(reader, "PhoneNumber") ? reader["PhoneNumber"]?.ToString() : null,
                AreaName = HasColumn(reader, "AreaName") ? reader["AreaName"]?.ToString() : null,
                CityName = HasColumn(reader, "CityName") ? reader["CityName"]?.ToString() : null
            };

            return project;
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
