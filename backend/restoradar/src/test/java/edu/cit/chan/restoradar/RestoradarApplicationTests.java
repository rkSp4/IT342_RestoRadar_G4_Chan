package edu.cit.chan.restoradar;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import edu.cit.chan.restoradar.feature.user.UserRepository;
import edu.cit.chan.restoradar.feature.restaurant.RestaurantRepository;
import edu.cit.chan.restoradar.feature.review.ReviewRepository;

@SpringBootTest
class RestoradarApplicationTests {

    
    @MockBean private UserRepository userRepository;
    @MockBean private RestaurantRepository restaurantRepository;
    @MockBean private ReviewRepository reviewRepository;

    @Test
    void contextLoads() {
        
    }
}