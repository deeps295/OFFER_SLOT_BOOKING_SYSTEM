namespace SmartBooking.API.DTOs
{
    public record LoginRequest(string Email, string Password);

    public record LoginResponse(string Token, string Username, string Email, string Role, string TokenExpiry);
}
