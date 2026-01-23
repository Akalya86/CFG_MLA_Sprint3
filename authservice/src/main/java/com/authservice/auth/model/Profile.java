package com.authservice.auth.model;

public class Profile {
    private Integer age;
    private Double height;
    private Double weight;
    private String fitnessGoal;
    private String activityLevel;
    private String dietPreference;
    private String preferredWorkout;
    private String preferredTime;
    private Integer dailyWaterIntake;
    private Integer sleepHours;
    private Boolean smoker;
    private Boolean alcoholConsumer;
    private String wearableDevice;
    

    // Getters and setters...
    
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public Double getHeight() { return height; }
    public void setHeight(Double height) { this.height = height; }

    public Double getWeight() { return weight; }
    public void setWeight(Double weight) { this.weight = weight; }

    public String getFitnessGoal() { return fitnessGoal; }
    public void setFitnessGoal(String fitnessGoal) { this.fitnessGoal = fitnessGoal; }

    public String getActivityLevel() { return activityLevel; }
    public void setActivityLevel(String activityLevel) { this.activityLevel = activityLevel; }

    public String getDietPreference() { return dietPreference; }
    public void setDietPreference(String dietPreference) { this.dietPreference = dietPreference; }

    public String getPreferredWorkout() { return preferredWorkout; }
    public void setPreferredWorkout(String preferredWorkout) { this.preferredWorkout = preferredWorkout; }

    public String getPreferredTime() { return preferredTime; }
    public void setPreferredTime(String preferredTime) { this.preferredTime = preferredTime; }

    public Integer getDailyWaterIntake() { return dailyWaterIntake; }
    public void setDailyWaterIntake(Integer dailyWaterIntake) { this.dailyWaterIntake = dailyWaterIntake; }

    public Integer getSleepHours() { return sleepHours; }
    public void setSleepHours(Integer sleepHours) { this.sleepHours = sleepHours; }

    public Boolean getSmoker() { return smoker; }
    public void setSmoker(Boolean smoker) { this.smoker = smoker; }

    public Boolean getAlcoholConsumer() { return alcoholConsumer; }
    public void setAlcoholConsumer(Boolean alcoholConsumer) { this.alcoholConsumer = alcoholConsumer; }

    public String getWearableDevice() { return wearableDevice; }
    public void setWearableDevice(String wearableDevice) { this.wearableDevice = wearableDevice; }
}