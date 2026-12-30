using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using BuniyaadSetu.Models;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace BuniyaadSetu.Services
{
    public interface ILocationService
    {
        Task<List<LocationDto>> GetAllLocationsAsync();
    }

    public class LocationService : ILocationService
    {
        private readonly string _connectionString;

        public LocationService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        public async Task<List<LocationDto>> GetAllLocationsAsync()
        {
            var locations = new List<LocationDto>();

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "SELECT LocationId, CityName, AreaName, Latitude, Longitude, PostalCode, State FROM Locations WHERE IsActive = 1 ORDER BY CityName, AreaName",
                    conn);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    locations.Add(new LocationDto
                    {
                        LocationId = Convert.ToInt32(reader["LocationId"]),
                        CityName = reader["CityName"]?.ToString() ?? "",
                        AreaName = reader["AreaName"]?.ToString() ?? "",
                        Latitude = reader["Latitude"] != DBNull.Value ? Convert.ToDecimal(reader["Latitude"]) : 0,
                        Longitude = reader["Longitude"] != DBNull.Value ? Convert.ToDecimal(reader["Longitude"]) : 0,
                        PostalCode = reader["PostalCode"]?.ToString() ?? "",
                        State = reader["State"]?.ToString() ?? ""
                    });
                }
            }
            catch
            {
                // Return empty list on error
            }

            return locations;
        }
    }
}
