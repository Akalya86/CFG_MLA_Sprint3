package com.authservice.auth.config;

import com.authservice.auth.model.Feedback;
import com.authservice.auth.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Override
    public void run(String... args) throws Exception {
        // Check if feedbacks already exist
        if (feedbackRepository.count() == 0) {
            // Insert initial feedback data
            feedbackRepository.save(new Feedback(1, "https://via.placeholder.com/60/FF6B6B/ffffff?text=JD", "John Davis", 5, "This fitness app transformed my workout routine! The tracking features are intuitive and the insights are incredibly helpful. Highly recommend!"));
            feedbackRepository.save(new Feedback(2, "https://via.placeholder.com/60/4ECDC4/ffffff?text=SJ", "Sarah Johnson", 4, "Great app overall! The exercise tracking is smooth and the statistics dashboard gives me clear insights into my progress. A few more features would be nice."));
            feedbackRepository.save(new Feedback(3, "https://via.placeholder.com/60/45B7D1/ffffff?text=MR", "Michael Rodriguez", 5, "Absolutely love it! The interface is clean, the app is fast, and it keeps me motivated with daily activity tracking. Best fitness app I've used."));
            feedbackRepository.save(new Feedback(4, "https://via.placeholder.com/60/FFA07A/ffffff?text=EC", "Emily Chen", 4, "Very helpful for staying on track with my fitness goals. The weekly journal feature is awesome for reflection. Would love to see social sharing options."));
            feedbackRepository.save(new Feedback(5, "https://via.placeholder.com/60/98D8C8/ffffff?text=AP", "Alex Patel", 5, "Fantastic app! The user experience is excellent and I love how easy it is to log activities. The stats visualization makes me want to exercise more!"));
            
            System.out.println("Feedback data initialized successfully!");
        }
    }
}
