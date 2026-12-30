using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BuniyaadSetu.Models;
using BuniyaadSetu.Services;
using System.Security.Claims;
using System.Threading.Tasks;

namespace BuniyaadSetu.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;

        public ProjectsController(IProjectService projectService)
        {
            _projectService = projectService;
        }

        /// <summary>
        /// Create a new project (Homeowner only)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Homeowner")]
        public async Task<IActionResult> CreateProject([FromBody] CreateProjectRequest request)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var project = await _projectService.CreateProjectAsync(userId, request);
            if (project == null)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "Failed to create project" });

            return Ok(new ApiResponse<HomeownerProjectDto>
            {
                Success = true,
                Message = "Project created successfully",
                Data = project
            });
        }

        /// <summary>
        /// Get homeowner dashboard (active projects, stats)
        /// </summary>
        [HttpGet("dashboard")]
        [Authorize]
        public async Task<IActionResult> GetDashboard()
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var dashboard = await _projectService.GetHomeownerDashboardAsync(userId);
            return Ok(new ApiResponse<HomeownerDashboardDto>
            {
                Success = true,
                Message = "Dashboard loaded",
                Data = dashboard
            });
        }

        /// <summary>
        /// Get project details with bids
        /// </summary>
        [HttpGet("{id:int}")]
        [Authorize]
        public async Task<IActionResult> GetProject(int id)
        {
            var project = await _projectService.GetProjectWithBidsAsync(id);
            if (project == null)
                return NotFound(new ApiResponse<string> { Success = false, Message = "Project not found" });

            return Ok(new ApiResponse<HomeownerProjectDto>
            {
                Success = true,
                Message = "Project loaded",
                Data = project
            });
        }

        /// <summary>
        /// Accept a bid on own project — creates a contract
        /// </summary>
        [HttpPost("{id:int}/accept-bid")]
        [Authorize(Roles = "Homeowner")]
        public async Task<IActionResult> AcceptBid(int id, [FromBody] AcceptBidRequest request)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var ok = await _projectService.AcceptBidAsync(id, userId, request.BidId, request.StartDate, request.ExpectedEndDate);
            if (!ok)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "Could not accept bid" });

            return Ok(new ApiResponse<string> { Success = true, Message = "Bid accepted. Contract created." });
        }

        /// <summary>
        /// Search projects with filters
        /// </summary>
        [HttpGet("search")]
        [Authorize]
        public async Task<IActionResult> SearchProjects([FromQuery] SearchProjectsRequest request)
        {
            var result = await _projectService.SearchProjectsAsync(request);
            return Ok(result);
        }

        private int GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (claim == null) return 0;
            return int.TryParse(claim.Value, out int id) ? id : 0;
        }
    }
}
