using System;
using System.Data;
using System.Threading.Tasks;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace BuniyaadSetu.Services
{
    public interface INotificationService
    {
        Task SendNotificationAsync(int userId, string type, string title, string message,
            int? projectId = null, int? bidId = null);
    }

    public class NotificationService : INotificationService
    {
        private readonly string _connectionString;

        public NotificationService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        public async Task SendNotificationAsync(int userId, string type, string title, string message,
            int? projectId = null, int? bidId = null)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "INSERT INTO Notifications (UserId, NotificationType, NotificationTitle, NotificationMessage, " +
                    "RelatedProjectId, RelatedBidId, IsRead, CreatedDate) " +
                    "VALUES (@UserId, @NotificationType, @NotificationTitle, @NotificationMessage, " +
                    "@RelatedProjectId, @RelatedBidId, 0, GETDATE())",
                    conn);

                cmd.Parameters.AddWithValue("@UserId", userId);
                cmd.Parameters.AddWithValue("@NotificationType", (object?)type ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@NotificationTitle", (object?)title ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@NotificationMessage", (object?)message ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@RelatedProjectId", (object?)projectId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@RelatedBidId", (object?)bidId ?? DBNull.Value);

                await cmd.ExecuteNonQueryAsync();
            }
            catch
            {
                // Notifications are best-effort — don't fail the main operation
            }
        }
    }
}
