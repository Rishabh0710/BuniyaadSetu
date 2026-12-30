using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BuniyaadSetu.Models;
using BuniyaadSetu.Services;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;

namespace BuniyaadSetu.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ContractorController : ControllerBase
    {
        private readonly IContractorService _contractorService;

        public ContractorController(IContractorService contractorService)
        {
            _contractorService = contractorService;
        }

        /// <summary>
        /// Get contractor dashboard
        /// </summary>
        [HttpGet("dashboard")]
        [Authorize]
        public async Task<IActionResult> GetDashboard()
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var dashboard = await _contractorService.GetContractorDashboardAsync(userId);
            return Ok(new ApiResponse<ContractorDashboardDto>
            {
                Success = true,
                Message = "Dashboard loaded",
                Data = dashboard
            });
        }

        /// <summary>
        /// Submit a bid on a project (Contractor only)
        /// </summary>
        [HttpPost("bid")]
        [Authorize(Roles = "Contractor")]
        public async Task<IActionResult> SubmitBid([FromBody] SubmitBidRequest request)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            // ContractorProfileId is typically the same as UserId or looked up separately
            // For now we pass UserId as contractorProfileId — the SP can resolve it
            var bid = await _contractorService.SubmitBidAsync(userId, request);
            if (bid == null)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "Failed to submit bid" });

            return Ok(new ApiResponse<ContractorBidDto>
            {
                Success = true,
                Message = "Bid submitted successfully",
                Data = bid
            });
        }

        /// <summary>
        /// Get all bids submitted by the logged-in contractor
        /// </summary>
        [HttpGet("bids")]
        [Authorize(Roles = "Contractor")]
        public async Task<IActionResult> GetMyBids()
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var bids = await _contractorService.GetMyBidsAsync(userId);
            return Ok(new ApiResponse<List<MyBidDto>>
            {
                Success = true,
                Message = "Bids loaded",
                Data = bids
            });
        }

        /// <summary>
        /// Get contractor profile by id
        /// </summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetContractorProfile(int id)
        {
            var profile = await _contractorService.GetContractorProfileAsync(id);
            if (profile == null)
                return NotFound(new ApiResponse<string> { Success = false, Message = "Contractor not found" });

            return Ok(new ApiResponse<ContractorProfileDto>
            {
                Success = true,
                Message = "Profile loaded",
                Data = profile
            });
        }

        /// <summary>
        /// Get nearby contractors for a location
        /// </summary>
        [HttpGet("nearby/{locationId:int}")]
        public async Task<IActionResult> GetNearbyContractors(int locationId, [FromQuery] string? specialization = null)
        {
            var contractors = await _contractorService.GetNearbyContractorsAsync(locationId, specialization);
            return Ok(new ApiResponse<System.Collections.Generic.List<ContractorProfileDto>>
            {
                Success = true,
                Message = "Contractors loaded",
                Data = contractors
            });
        }

        private int GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (claim == null) return 0;
            return int.TryParse(claim.Value, out int id) ? id : 0;
        }
    }
}
