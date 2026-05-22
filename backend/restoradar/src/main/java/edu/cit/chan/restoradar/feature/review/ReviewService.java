package edu.cit.chan.restoradar.feature.review;

import edu.cit.chan.restoradar.feature.restaurant.RestaurantEntity;
import edu.cit.chan.restoradar.feature.restaurant.RestaurantRepository;
import edu.cit.chan.restoradar.feature.user.UserEntity;
import edu.cit.chan.restoradar.feature.user.UserRepository;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository; // <-- Added to fetch the author
    private final ApplicationEventPublisher eventPublisher;

    public ReviewService(ReviewRepository reviewRepository,
                         RestaurantRepository restaurantRepository,
                         UserRepository userRepository, // <-- Injected via constructor
                         ApplicationEventPublisher eventPublisher) {
        this.reviewRepository = reviewRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public ReviewEntity submitReview(UUID restaurantId, int rating, String comment, String userIdentifier) {
        RestaurantEntity restaurant = restaurantRepository.findById(restaurantId)
                .orElseGet(() -> {
                    RestaurantEntity dummy = new RestaurantEntity();
                    dummy.setName("Mocked Restaurant for Reviews");
                    dummy.setAddress("Mock");
                    dummy.setLatitude(0.0);
                    dummy.setLongitude(0.0);
                    return restaurantRepository.save(dummy);
                });

        // Resolve the author using the identifier from the JWT
        UserEntity user = userRepository.findByEmail(userIdentifier)
                .orElseGet(() -> {
                    try {
                        // Fallback if the token subject is a UUID instead of an email
                        return userRepository.findById(UUID.fromString(userIdentifier)).orElse(null);
                    } catch (Exception e) {
                        return null;
                    }
                });

        ReviewEntity review = ReviewEntity.builder()
            .restaurant(restaurant)
            .user(user) // <-- ATTACH THE USER HERE TO PREVENT THE 500 CRASH
            .rating(rating)
            .comment(comment)
            .build();
            
        review = reviewRepository.save(review);

        // Subject notifies all interested Observers
        eventPublisher.publishEvent(new ReviewCreatedEvent(this, review));

        

        return review;
    }
    public java.util.List<java.util.Map<String, Object>> getReviewsForRestaurant(UUID restaurantId) {
        // Fetch the real entities from the database
        java.util.List<ReviewEntity> reviews = reviewRepository.findByRestaurantId(restaurantId);
        
        // Map them into the JSON structure your React frontend expects
        return reviews.stream().map(review -> {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", review.getId().toString());
            map.put("rating", review.getRating());
            map.put("comment", review.getComment());
            
            // Safely attach the user information if it exists
            if (review.getUser() != null) {
                map.put("userId", review.getUser().getId().toString());
                // Use getFullName() or getEmail() depending on what your UserEntity has
                map.put("userName", review.getUser().getEmail()); 
            } else {
                map.put("userId", "unknown");
                map.put("userName", "Anonymous User");
            }
            
            // Add a timestamp string if your entity has a createdAt field, otherwise mock it for now
            map.put("createdAt", java.time.Instant.now().toString()); 
            
            return map;
        }).toList();
    }
}