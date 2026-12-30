using System;
using System.Collections.Generic;

namespace BuniyaadSetu.Models
{
    // ============================================================================
    // AUTH MODELS
    // ============================================================================

    public class RegisterRequest
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Password { get; set; }
        public string? UserType { get; set; }
    }

    public class LoginRequest
    {
        public string? Email { get; set; }
        public string? Password { get; set; }
    }

    public class ForgotPasswordRequest
    {
        public string? PhoneNumber { get; set; }
    }

    public class ResetPasswordRequest
    {
        public string? PhoneNumber { get; set; }
        public string? Otp { get; set; }
        public string? NewPassword { get; set; }
    }

    public class PasswordResetResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        // Only populated in Development so the OTP can be shown on-screen
        // until an SMS provider (Msg91/Twilio) is integrated.
        public string? DevOtp { get; set; }
    }

    public class AuthResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string Token { get; set; }
        public UserDto User { get; set; }
    }

    // ============================================================================
    // USER MODELS
    // ============================================================================

    public class UserDto
    {
        public int UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string UserType { get; set; }
        public string ProfilePictureUrl { get; set; }
        public string Bio { get; set; }
        public bool IsVerified { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    public class UpdateProfileRequest
    {
        public string? FullName { get; set; }
        public string? Bio { get; set; }
        public string? ProfilePictureUrl { get; set; }
    }

    // ============================================================================
    // LOCATION MODELS
    // ============================================================================

    public class LocationDto
    {
        public int LocationId { get; set; }
        public string CityName { get; set; }
        public string AreaName { get; set; }
        public decimal Latitude { get; set; }
        public decimal Longitude { get; set; }
        public string PostalCode { get; set; }
        public string State { get; set; }
    }

    public class LocationRequest
    {
        public string CityName { get; set; }
        public string AreaName { get; set; }
        public decimal Latitude { get; set; }
        public decimal Longitude { get; set; }
        public string PostalCode { get; set; }
        public string State { get; set; }
    }

    // ============================================================================
    // CONTRACTOR MODELS
    // ============================================================================

    public class ContractorProfileDto
    {
        public int ContractorProfileId { get; set; }
        public int UserId { get; set; }
        public UserDto User { get; set; }
        public string SpecializationType { get; set; }
        public int YearsOfExperience { get; set; }
        public int LocationId { get; set; }
        public LocationDto Location { get; set; }
        public int ServiceRadius { get; set; }
        public decimal RatePerSquareFeet { get; set; }
        public string CertificateOrLicense { get; set; }
        public decimal AverageRating { get; set; }
        public int TotalProjectsCompleted { get; set; }
        public bool IsAvailable { get; set; }
    }

    public class CreateContractorProfileRequest
    {
        public string SpecializationType { get; set; }
        public int YearsOfExperience { get; set; }
        public int LocationId { get; set; }
        public int ServiceRadius { get; set; }
        public decimal RatePerSquareFeet { get; set; }
        public string CertificateOrLicense { get; set; }
    }

    public class UpdateContractorProfileRequest
    {
        public string SpecializationType { get; set; }
        public int YearsOfExperience { get; set; }
        public int ServiceRadius { get; set; }
        public decimal RatePerSquareFeet { get; set; }
        public bool IsAvailable { get; set; }
    }

    // ============================================================================
    // PROJECT MODELS
    // ============================================================================

    public class HomeownerProjectDto
    {
        public int ProjectId { get; set; }
        public int UserId { get; set; }
        public UserDto User { get; set; }
        public string ProjectTitle { get; set; }
        public string ProjectDescription { get; set; }
        public int LocationId { get; set; }
        public LocationDto Location { get; set; }
        public int SquareFeet { get; set; }
        public string ProjectType { get; set; }
        public string BudgetRange { get; set; }
        public string EstimatedDuration { get; set; }
        public string ProjectPhotos { get; set; } // JSON array
        public decimal Latitude { get; set; }
        public decimal Longitude { get; set; }
        public string Status { get; set; }
        public int BidsCount { get; set; }
        public DateTime CreatedDate { get; set; }

        // Populated by sp_GetProjectWithBids (project detail view)
        public string HomeownerName { get; set; }
        public string PhoneNumber { get; set; }
        public string AreaName { get; set; }
        public string CityName { get; set; }
        public List<ProjectBidDto> Bids { get; set; }
    }

    public class ProjectBidDto
    {
        public int BidId { get; set; }
        public decimal QuotedPricePerSquareFeet { get; set; }
        public decimal TotalEstimatedCost { get; set; }
        public string BidType { get; set; }
        public int EstimatedDurationDays { get; set; }
        public string BidDescription { get; set; }
        public string Status { get; set; }
        public DateTime BidDate { get; set; }
        public string ContractorName { get; set; }
        public string PhoneNumber { get; set; }
        public string ProfilePictureUrl { get; set; }
        public string SpecializationType { get; set; }
        public int YearsOfExperience { get; set; }
        public decimal AverageRating { get; set; }
    }

    public class CreateProjectRequest
    {
        public string ProjectTitle { get; set; }
        public string ProjectDescription { get; set; }
        public int LocationId { get; set; }
        public int SquareFeet { get; set; }
        public string ProjectType { get; set; }
        public string BudgetRange { get; set; }
        public string EstimatedDuration { get; set; }
        public string ProjectPhotos { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
    }

    public class UpdateProjectRequest
    {
        public string ProjectTitle { get; set; }
        public string ProjectDescription { get; set; }
        public string BudgetRange { get; set; }
        public string Status { get; set; }
    }

    // ============================================================================
    // BID MODELS
    // ============================================================================

    public class ContractorBidDto
    {
        public int BidId { get; set; }
        public int ProjectId { get; set; }
        public int ContractorProfileId { get; set; }
        public ContractorProfileDto ContractorProfile { get; set; }
        public decimal QuotedPricePerSquareFeet { get; set; }
        public decimal TotalEstimatedCost { get; set; }
        public int EstimatedDurationDays { get; set; }
        public string BidDescription { get; set; }
        public DateTime CompletionDeadline { get; set; }
        public string Status { get; set; }
        public DateTime BidDate { get; set; }
        public DateTime? AcceptedDate { get; set; }
    }

    public class SubmitBidRequest
    {
        public int ProjectId { get; set; }
        public decimal QuotedPricePerSquareFeet { get; set; }
        public int EstimatedDurationDays { get; set; }
        public string BidDescription { get; set; }
        public DateTime CompletionDeadline { get; set; }
    }

    public class MyBidDto
    {
        public int BidId { get; set; }
        public int ProjectId { get; set; }
        public string ProjectTitle { get; set; }
        public string ProjectType { get; set; }
        public int SquareFeet { get; set; }
        public decimal QuotedPricePerSquareFeet { get; set; }
        public decimal TotalEstimatedCost { get; set; }
        public int EstimatedDurationDays { get; set; }
        public string BidDescription { get; set; }
        public string Status { get; set; }
        public DateTime BidDate { get; set; }
        public DateTime? CompletionDeadline { get; set; }
    }

    // ============================================================================
    // CONTRACT MODELS
    // ============================================================================

    public class ContractDto
    {
        public int ContractId { get; set; }
        public int BidId { get; set; }
        public int ProjectId { get; set; }
        public int ContractorProfileId { get; set; }
        public DateTime SignedDate { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpectedEndDate { get; set; }
        public DateTime? ActualEndDate { get; set; }
        public decimal ContractAmount { get; set; }
        public string ContractStatus { get; set; }
        public string TermsAndConditions { get; set; }
        public string ContractDocumentUrl { get; set; }
    }

    public class AcceptBidRequest
    {
        public int BidId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpectedEndDate { get; set; }
    }

    // ============================================================================
    // PAYMENT MODELS
    // ============================================================================

    public class PaymentDto
    {
        public int PaymentId { get; set; }
        public int ContractId { get; set; }
        public int ProjectId { get; set; }
        public decimal PaymentAmount { get; set; }
        public int PaymentPercentage { get; set; }
        public string PaymentStatus { get; set; }
        public string MilestoneDescription { get; set; }
        public int MilestonePercentage { get; set; }
        public string TransactionId { get; set; }
        public DateTime? PaymentDate { get; set; }
        public DateTime DueDate { get; set; }
    }

    public class RecordPaymentRequest
    {
        public int ContractId { get; set; }
        public decimal PaymentAmount { get; set; }
        public int PaymentPercentage { get; set; }
        public string MilestoneDescription { get; set; }
        public int MilestonePercentage { get; set; }
        public string TransactionId { get; set; }
    }

    // ============================================================================
    // REVIEW MODELS
    // ============================================================================

    public class ReviewDto
    {
        public int ReviewId { get; set; }
        public int ContractId { get; set; }
        public int ReviewerUserId { get; set; }
        public UserDto Reviewer { get; set; }
        public int ContractorProfileId { get; set; }
        public decimal Rating { get; set; }
        public string ReviewText { get; set; }
        public DateTime ReviewDate { get; set; }
        public bool IsAnonymous { get; set; }
    }

    public class AddReviewRequest
    {
        public int ContractId { get; set; }
        public int ContractorProfileId { get; set; }
        public decimal Rating { get; set; }
        public string ReviewText { get; set; }
        public bool IsAnonymous { get; set; }
    }

    // ============================================================================
    // MESSAGE MODELS
    // ============================================================================

    public class MessageDto
    {
        public int MessageId { get; set; }
        public int SenderId { get; set; }
        public UserDto Sender { get; set; }
        public int ReceiverId { get; set; }
        public UserDto Receiver { get; set; }
        public int? ProjectId { get; set; }
        public int? BidId { get; set; }
        public string MessageContent { get; set; }
        public string MessageType { get; set; }
        public string AttachmentUrl { get; set; }
        public bool IsRead { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    public class SendMessageRequest
    {
        public int ReceiverId { get; set; }
        public int? ProjectId { get; set; }
        public int? BidId { get; set; }
        public string MessageContent { get; set; }
        public string MessageType { get; set; }
        public string AttachmentUrl { get; set; }
    }

    // ============================================================================
    // NOTIFICATION MODELS
    // ============================================================================

    public class NotificationDto
    {
        public int NotificationId { get; set; }
        public int UserId { get; set; }
        public string NotificationType { get; set; }
        public string NotificationTitle { get; set; }
        public string NotificationMessage { get; set; }
        public int? RelatedProjectId { get; set; }
        public int? RelatedBidId { get; set; }
        public bool IsRead { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    // ============================================================================
    // SEARCH & FILTER MODELS
    // ============================================================================

    public class SearchProjectsRequest
    {
        public int? LocationId { get; set; }
        public string ProjectType { get; set; }
        public int? MinSquareFeet { get; set; }
        public int? MaxSquareFeet { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class SearchContractorsRequest
    {
        public int LocationId { get; set; }
        public int MaxDistance { get; set; } = 20;
        public string SpecializationType { get; set; }
        public decimal? MinRating { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    // ============================================================================
    // DASHBOARD MODELS
    // ============================================================================

    public class HomeownerDashboardDto
    {
        public List<HomeownerProjectDto> ActiveProjects { get; set; }
        public int CompletedProjectsCount { get; set; }
        public decimal TotalSpent { get; set; }
        public int TotalContractorsHired { get; set; }
    }

    public class ContractorDashboardDto
    {
        public int ActiveProjectsCount { get; set; }
        public int PendingBidsCount { get; set; }
        public decimal AverageRating { get; set; }
        public decimal TotalEarnings { get; set; }
        public int CompletedProjectsCount { get; set; }
        public List<HomeownerProjectDto> RecentProjects { get; set; }
    }

    // ============================================================================
    // API RESPONSE MODELS
    // ============================================================================

    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public T Data { get; set; }
        public List<string> Errors { get; set; }
    }

    public class PaginatedResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public List<T> Data { get; set; }
        public int TotalCount { get; set; }
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
    }
}
