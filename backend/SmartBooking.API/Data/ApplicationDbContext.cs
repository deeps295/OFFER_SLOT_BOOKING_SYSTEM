using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Models;

namespace SmartBooking.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Business> Businesses => Set<Business>();
        public DbSet<Offer> Offers => Set<Offer>();
        public DbSet<OfferSlot> OfferSlots => Set<OfferSlot>();
        public DbSet<Booking> Bookings => Set<Booking>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Seed Admin User, Business etc. can also be done here or in DbInitializer.

            // Decimal Precision Configuration
            modelBuilder.Entity<Offer>()
                .Property(o => o.OriginalPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Offer>()
                .Property(o => o.OfferPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Offer>()
                .Property(o => o.DiscountPercentage)
                .HasPrecision(5, 2);

            // Indexes
            modelBuilder.Entity<Booking>()
                .HasIndex(b => b.BookingReference)
                .IsUnique();

            modelBuilder.Entity<Offer>()
                .HasIndex(o => o.Status);

            modelBuilder.Entity<OfferSlot>()
                .HasIndex(s => s.SlotDate);

            // Global Soft Delete Filter for Offers
            modelBuilder.Entity<Offer>()
                .HasQueryFilter(o => !o.IsDeleted);

            // Relationships Configuration
            modelBuilder.Entity<Offer>()
                .HasOne(o => o.Business)
                .WithMany(b => b.Offers)
                .HasForeignKey(o => o.BusinessId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OfferSlot>()
                .HasOne(s => s.Offer)
                .WithMany(o => o.Slots)
                .HasForeignKey(s => s.OfferId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Slot)
                .WithMany(s => s.Bookings)
                .HasForeignKey(b => b.SelectedSlotId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Offer)
                .WithMany(o => o.Bookings)
                .HasForeignKey(b => b.OfferId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
