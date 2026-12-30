using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using BuniyaadSetu.Controllers;
using BuniyaadSetu.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.Net.Http;

namespace BuniyaadSetu.Services
{
    public class AuthService : IAuthService
    {
        private readonly string _connectionString;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;

        // In-memory OTP store (phone -> otp + expiry). Replace with DB/Redis
        // when an SMS provider is integrated.
        private static readonly ConcurrentDictionary<string, (string Otp, DateTime ExpiresAt)> _otpStore = new();
        private static readonly TimeSpan OtpTtl = TimeSpan.FromMinutes(10);
        private static readonly HttpClient _http = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };

        public AuthService(IConfiguration configuration, IWebHostEnvironment environment)
        {
            _configuration = configuration;
            _environment = environment;
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
        {
            try
            {
                string hashedPassword = BCrypt.Net.BCrypt.HashPassword(request.Password);

                // If email not provided, generate one from phone number
                string email = string.IsNullOrWhiteSpace(request.Email)
                    ? $"{request.PhoneNumber}@buniyaadsetu.app"
                    : request.Email;

                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("sp_RegisterUser", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@FullName", (object?)request.FullName ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Email", email);
                cmd.Parameters.AddWithValue("@PhoneNumber", (object?)request.PhoneNumber ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@PasswordHash", hashedPassword);
                cmd.Parameters.AddWithValue("@UserType", (object?)request.UserType ?? DBNull.Value);

                using var reader = await cmd.ExecuteReaderAsync();
                if (!await reader.ReadAsync())
                    return new AuthResponse { Success = false, Message = "Registration failed" };

                int newUserId = reader["UserId"] != DBNull.Value ? Convert.ToInt32(reader["UserId"]) : -1;
                string spMessage = reader["Message"]?.ToString() ?? "";
                reader.Close();

                if (newUserId <= 0 || spMessage != "Success")
                    return new AuthResponse { Success = false, Message = spMessage };

                // If contractor, auto-create ContractorProfile so they appear in search
                if (string.Equals(request.UserType, "Contractor", StringComparison.OrdinalIgnoreCase))
                {
                    using var cpCmd = new SqlCommand(
                        "INSERT INTO ContractorProfiles " +
                        "(UserId, SpecializationType, YearsOfExperience, LocationId, ServiceRadius, RatePerSquareFeet, AverageRating, TotalProjectsCompleted, IsAvailable, UpdatedDate) " +
                        "VALUES (@UserId, 'General', 0, 1, 20, 0, 0, 0, 1, GETDATE())", conn);
                    cpCmd.Parameters.AddWithValue("@UserId", newUserId);
                    await cpCmd.ExecuteNonQueryAsync();
                }

                // Fetch full user row
                using var cmd2 = new SqlCommand(
                    "SELECT UserId, FullName, Email, PhoneNumber, UserType, ProfilePictureUrl, Bio, IsVerified, CreatedDate " +
                    "FROM Users WHERE UserId = @UserId", conn);
                cmd2.Parameters.AddWithValue("@UserId", newUserId);
                using var reader2 = await cmd2.ExecuteReaderAsync();
                if (await reader2.ReadAsync())
                {
                    var user = MapUserDto(reader2);
                    var token = GenerateJwtToken(user);
                    return new AuthResponse { Success = true, Message = "Registration successful", Token = token, User = user };
                }

                return new AuthResponse { Success = false, Message = "Registration failed" };
            }
            catch (SqlException ex) when (ex.Number == 2627 || ex.Number == 2601)
            {
                return new AuthResponse { Success = false, Message = "Phone number already registered" };
            }
            catch (Exception ex)
            {
                return new AuthResponse { Success = false, Message = ex.Message };
            }
        }

        public async Task<AuthResponse> LoginAsync(LoginRequest request)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                // Frontend sends phone number in the Email field
                using var cmd = new SqlCommand(
                    "SELECT UserId, FullName, Email, PhoneNumber, UserType, ProfilePictureUrl, Bio, IsVerified, CreatedDate, PasswordHash " +
                    "FROM Users WHERE (PhoneNumber = @Identifier OR Email = @Identifier) AND IsActive = 1",
                    conn);
                cmd.Parameters.AddWithValue("@Identifier", (object?)request.Email ?? DBNull.Value);

                using var reader = await cmd.ExecuteReaderAsync();
                if (!await reader.ReadAsync())
                {
                    return new AuthResponse { Success = false, Message = "Invalid credentials" };
                }

                string storedHash = reader["PasswordHash"]?.ToString() ?? "";
                bool passwordValid = BCrypt.Net.BCrypt.Verify(request.Password, storedHash);

                if (!passwordValid)
                {
                    return new AuthResponse { Success = false, Message = "Invalid credentials" };
                }

                var user = MapUserDto(reader);
                reader.Close();

                var token = GenerateJwtToken(user);
                return new AuthResponse
                {
                    Success = true,
                    Message = "Login successful",
                    Token = token,
                    User = user
                };
            }
            catch (Exception ex)
            {
                return new AuthResponse { Success = false, Message = ex.Message };
            }
        }

        public async Task<AuthResponse> UpdateProfileAsync(int userId, UpdateProfileRequest request)
        {
            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "UPDATE Users SET FullName = @Name, Bio = @Bio, ProfilePictureUrl = @Pic WHERE UserId = @Uid", conn);
                cmd.Parameters.AddWithValue("@Name", (object?)request.FullName ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Bio", (object?)request.Bio ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Pic", (object?)request.ProfilePictureUrl ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Uid", userId);
                await cmd.ExecuteNonQueryAsync();

                using var cmd2 = new SqlCommand(
                    "SELECT UserId, FullName, Email, PhoneNumber, UserType, ProfilePictureUrl, Bio, IsVerified, CreatedDate " +
                    "FROM Users WHERE UserId = @Uid", conn);
                cmd2.Parameters.AddWithValue("@Uid", userId);
                using var reader = await cmd2.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    var user = MapUserDto(reader);
                    return new AuthResponse
                    {
                        Success = true,
                        Message = "Profile updated",
                        Token = GenerateJwtToken(user),
                        User = user
                    };
                }
                return new AuthResponse { Success = false, Message = "User not found" };
            }
            catch (Exception ex)
            {
                return new AuthResponse { Success = false, Message = ex.Message };
            }
        }

        public async Task<PasswordResetResponse> ForgotPasswordAsync(ForgotPasswordRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.PhoneNumber))
                    return new PasswordResetResponse { Success = false, Message = "Phone number required" };

                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var check = new SqlCommand(
                    "SELECT COUNT(1) FROM Users WHERE PhoneNumber = @Phone AND IsActive = 1", conn);
                check.Parameters.AddWithValue("@Phone", request.PhoneNumber.Trim());
                int count = (int)(await check.ExecuteScalarAsync() ?? 0);
                if (count == 0)
                    return new PasswordResetResponse { Success = false, Message = "No account found with this number" };

                // Generate 6-digit OTP
                var otpBytes = RandomNumberGenerator.GetBytes(4);
                int otpNum = (int)(BitConverter.ToUInt32(otpBytes) % 1000000);
                string otp = otpNum.ToString("D6");

                _otpStore[request.PhoneNumber.Trim()] = (otp, DateTime.UtcNow.Add(OtpTtl));

                // Send real SMS when an SMS provider is configured
                // (appsettings: Sms:AuthKey, Sms:SenderId, Sms:Message).
                // Without keys the OTP is only returned in Development.
                bool smsSent = await SendOtpSmsAsync(request.PhoneNumber.Trim(), otp);

                return new PasswordResetResponse
                {
                    Success = true,
                    Message = smsSent ? "OTP sent to your phone" : "OTP generated (SMS not configured)",
                    DevOtp = _environment.IsDevelopment() ? otp : null
                };
            }
            catch (Exception ex)
            {
                return new PasswordResetResponse { Success = false, Message = ex.Message };
            }
        }

        public async Task<PasswordResetResponse> ResetPasswordAsync(ResetPasswordRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.PhoneNumber) ||
                    string.IsNullOrWhiteSpace(request.Otp) ||
                    string.IsNullOrWhiteSpace(request.NewPassword) ||
                    request.NewPassword.Length < 4)
                    return new PasswordResetResponse { Success = false, Message = "Invalid input" };

                string phone = request.PhoneNumber.Trim();
                if (!_otpStore.TryGetValue(phone, out var entry) ||
                    entry.ExpiresAt < DateTime.UtcNow ||
                    entry.Otp != request.Otp.Trim())
                    return new PasswordResetResponse { Success = false, Message = "Invalid or expired OTP" };

                string hashed = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);

                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();
                using var cmd = new SqlCommand(
                    "UPDATE Users SET PasswordHash = @Hash WHERE PhoneNumber = @Phone", conn);
                cmd.Parameters.AddWithValue("@Hash", hashed);
                cmd.Parameters.AddWithValue("@Phone", phone);
                int rows = await cmd.ExecuteNonQueryAsync();

                if (rows == 0)
                    return new PasswordResetResponse { Success = false, Message = "Account not found" };

                _otpStore.TryRemove(phone, out _);
                return new PasswordResetResponse { Success = true, Message = "Password updated. Please login." };
            }
            catch (Exception ex)
            {
                return new PasswordResetResponse { Success = false, Message = ex.Message };
            }
        }

        /// <summary>
        /// Sends the OTP via Msg91 (or compatible SMS gateway).
        /// Configure in appsettings:
        ///   "Sms": { "AuthKey": "...", "SenderId": "BUNSET", "Message": "Your Buniyaad Setu OTP is {otp}" }
        /// Returns false when SMS is not configured or the gateway call fails.
        /// </summary>
        private async Task<bool> SendOtpSmsAsync(string phone, string otp)
        {
            var authKey = _configuration["Sms:AuthKey"];
            var senderId = _configuration["Sms:SenderId"];
            var messageTemplate = _configuration["Sms:Message"] ?? "Your Buniyaad Setu OTP is {otp}";
            if (string.IsNullOrWhiteSpace(authKey)) return false;

            try
            {
                // Msg91 sendhttp API (route 4 = transactional)
                var message = Uri.EscapeDataString(messageTemplate.Replace("{otp}", otp));
                var mobile = phone.StartsWith("91") ? phone : $"91{phone}";
                var url = $"https://api.msg91.com/api/sendhttp.php?route=4&sender={senderId}" +
                          $"&message={message}&mobiles={mobile}&authkey={authKey}";

                var response = await _http.GetAsync(url);
                var body = await response.Content.ReadAsStringAsync();
                return response.IsSuccessStatusCode && body.Contains("success", StringComparison.OrdinalIgnoreCase);
            }
            catch
            {
                return false;
            }
        }

        public async Task<AuthResponse> RefreshTokenAsync(string refreshToken)
        {
            // Stateless JWT — basic passthrough validation
            await Task.CompletedTask;
            return new AuthResponse { Success = false, Message = "Refresh not supported; please log in again" };
        }

        public async Task LogoutAsync()
        {
            // Stateless JWT — nothing to do server-side
            await Task.CompletedTask;
        }

        private string GenerateJwtToken(UserDto user)
        {
            var jwtKey = _configuration["Jwt:Key"]!;
            var issuer = _configuration["Jwt:Issuer"]!;
            var audience = _configuration["Jwt:Audience"]!;
            int expiryHours = int.Parse(_configuration["Jwt:ExpiryHours"] ?? "24");

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Name, user.FullName ?? ""),
                new Claim(ClaimTypes.Email, user.Email ?? ""),
                new Claim("UserType", user.UserType ?? ""),
                new Claim(ClaimTypes.Role, user.UserType ?? ""),
                new Claim("PhoneNumber", user.PhoneNumber ?? "")
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(expiryHours),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private static UserDto MapUserDto(SqlDataReader reader)
        {
            return new UserDto
            {
                UserId = Convert.ToInt32(reader["UserId"]),
                FullName = reader["FullName"]?.ToString(),
                Email = reader["Email"]?.ToString(),
                PhoneNumber = reader["PhoneNumber"]?.ToString(),
                UserType = reader["UserType"]?.ToString(),
                ProfilePictureUrl = reader["ProfilePictureUrl"]?.ToString(),
                Bio = reader["Bio"]?.ToString(),
                IsVerified = reader["IsVerified"] != DBNull.Value && Convert.ToBoolean(reader["IsVerified"]),
                CreatedDate = reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : DateTime.MinValue
            };
        }
    }
}
