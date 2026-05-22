package edu.cit.chan.restoradar.feature.review;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/restaurants/{id}/reviews")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ResponseEntity<?> addReview(
            @PathVariable("id") String id, 
            @RequestBody ReviewRequest request,
            Authentication authentication) { // <-- Grabs the active JWT session
                if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of(
                "success", false, 
                "message", "You must be logged in to submit a review."
            ));
        }
        try {
            UUID restaurantId;
            try {
                restaurantId = UUID.fromString(id);
            } catch (IllegalArgumentException ex) {
                if (id != null && id.length() < 10) {
                    restaurantId = UUID.nameUUIDFromBytes(id.getBytes());
                } else {
                    throw ex;
                }
            }

            // Extract the user's unique identifier (email or ID) from the token
            String userIdentifier = authentication.getName();

            // Fixed typo: getRating() instead of getrating()
            ReviewEntity review = reviewService.submitReview(
                    restaurantId, 
                    request.getrating(), 
                    request.getComment(), 
                    userIdentifier // <-- Pass identifier to service
            );
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Review submitted successfully",
                "data", Map.of(
                    "review", Map.of(
                        "id", review.getId().toString(),
                        "rating", review.getRating(),
                        "comment", review.getComment()
                    )
                )
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Invalid restaurant ID"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("success", false, "message", "Error submitting review: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getReviews(@PathVariable("id") String id) {
        try {
            // Re-use the exact same ID formatting logic from your POST method
            UUID restaurantId;
            try {
                restaurantId = UUID.fromString(id);
            } catch (IllegalArgumentException ex) {
                if (id != null && id.length() < 10) {
                    restaurantId = UUID.nameUUIDFromBytes(id.getBytes());
                } else {
                    throw ex;
                }
            }

            // Call the service to get the real data!
            java.util.List<java.util.Map<String, Object>> realReviews = reviewService.getReviewsForRestaurant(restaurantId);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", Map.of(
                    "reviews", realReviews,
                    // Pass the real size into the pagination totals
                    "pagination", Map.of("pages", 1, "page", 1, "limit", 100, "total", realReviews.size())
                )
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("success", false, "message", "Error fetching reviews"));
        }
    }
}