using Microsoft.AspNetCore.Mvc;
using BuniyaadSetu.Models;
using BuniyaadSetu.Services;
using System.Threading.Tasks;

namespace BuniyaadSetu.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LocationsController : ControllerBase
    {
        private readonly ILocationService _locationService;

        public LocationsController(ILocationService locationService)
        {
            _locationService = locationService;
        }

        /// <summary>
        /// Get all active locations
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var locations = await _locationService.GetAllLocationsAsync();
            return Ok(new ApiResponse<System.Collections.Generic.List<LocationDto>>
            {
                Success = true,
                Message = "Locations loaded",
                Data = locations
            });
        }
    }
}
