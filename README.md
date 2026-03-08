# MLA Fitness App

A simple and interactive fitness tracking application built with multiple microservices and programming languages. This application allows users to track their exercises, monitor their progress, and manage related wellness data over time.

The Activity Tracking functionality uses the MERN stack (MongoDB, Express.js, React, Node.js), the Analytics service uses Python/Flask and the Authentication Microservice using  Java/Spring Boot.

![Screenshot](screenshots/frontpage.png)  

### Project Setup Instructions

- One fork per group: Before you begin, one member of your group should fork this repository.
- Each group member should clone the forked version of the repository to their local environment or GitHub Codespace.
- All project work should be done in your group's fork.

### Current Features

- User registration and login for personalized tracking
- Cookie-based session handling with activity/idle timeout flow
- Log various types of exercises with descriptions, duration, and date
- Save and view GPS route activity
- Profile view/edit with authenticated access checks
- Nutrition tracking service for meal logging and totals
- See weekly and overall statistics dashboard
- Live video streaming 
- Interactive UI with Material-UI components
- Real-time data persistence with MongoDB
- Prometheus/Grafana observability stack for service metrics

| Service | Folder | Port | Notes |

| Frontend (React + Nginx) | `frontend/` | 80 | Main UI |
| Auth Service (Spring Boot) | `authservice/` | 8080 | Auth, session, profile APIs |
| Activity Tracking (Node/Express) | `activity-tracking/` | 5300 | Exercises, GPS, video invite APIs |
| Nutrition Service (Node/Express) | `nutrition-service/` | 4000 | Meals + nutrition totals |
| Analytics Service (Flask) | `analytics/` | 5050 | Aggregated statistics |
| MongoDB | docker image | 27017 | Primary datastore |
| Prometheus | `prometheus/` | 9090 | Metrics collection |
| Grafana | docker image | 3000 | Dashboards |
| Node Exporter | docker image | 9100 | Host metrics |
| Nginx Exporter | docker image | 9113 | Frontend/Nginx metrics |
| MongoDB Exporter | docker image | 9216 | MongoDB metrics |

Additional Services and Changes Added

- Added `nutrition-service` microservice for nutrition and meal tracking APIs.
- Added observability services: Prometheus, Grafana, Node Exporter, Nginx Exporter, MongoDB Exporter.
- Added Kubernetes network-policy support under `k8s/` with egress controls.
- Added SSRF guard middleware to Node services (`activity-tracking`, `nutrition-service`).
- Updated CORS behavior across Spring/Node/Flask services.
- Hardened auth/profile/session behavior:
  - Minimized auth/session response payloads to reduce PII exposure.
  - Profile endpoint uses safe response shape and ownership/session checks.
  - Forgot-password flow returns generic response to reduce account enumeration.
  - Session cookie lifecycle + frontend idle-timeout cookie flow documented and enforced.

### Prerequisites
- Docker + Docker Compose
- Node.js + npm 
- MongoDB
- npm or yarn
- Python Flask
- Java 8
(all already installed in the devcontainer)

Common service names:
- `frontend`
- `authservice`
- `activity-tracking`
- `nutrition-service`
- `analytics`
- `mongodb`
- `prometheus`
- `grafana`
- `node_exporter`
- `nginx_exporter`
- `mongodb_exporter`
  
## Development in Github Codespaces

#### Starting a new Devcontainer

1. Click on "Code"
2. Switch to the "Codespaces" tab
3. Create new Codespace from main
<img src="screenshots/codespaces.png" width="300"/>


4. Open Codespace in VS code for best experience:
<img src="screenshots/codespaces2.png" width="300"/>


Walktrough:

https://docs.github.com/en/codespaces/developing-in-a-codespace/using-github-codespaces-in-visual-studio-code


#### Check needed packages are installed:
```sh
sh .devcontainer/check-installation.sh 
```

expected output:

```
Checking installations...
node is /usr/local/bin/node
node is installed with version: v18.16.0
npm is /usr/local/bin/npm
npm is installed with version: 9.5.1
python3 is /usr/bin/python3
python3 is installed with version: Python 3.9.2
pip3 is /usr/bin/pip3
pip3 is installed with version: pip 20.3.4 from /usr/lib/python3/dist-packages/pip (python 3.9)
gradle is /usr/bin/gradle
gradle is installed with version: 
------------------------------------------------------------
Gradle 4.4.1
------------------------------------------------------------
......
Done checking installations.
```

if you're missing any version, please contact your course administrator. 


### Building entire project with Docker (+ starting containers up)
```sh
docker-compose up --build
```

### Start existing containers (no rebuild of images)
```sh
docker-compose up
```

#### Spinning up a single service
```sh
docker-compose up [servicename]
```

#### Shutting down a service
```sh
docker-compose down [servicename]
```


## Development without using Docker-Compose

#### Running Node.js Activity Tracker

```sh
cd activity-tracking
npm install
nodemon server
```

#### Running Flask application
```sh
cd analytics
flask run -h localhost -p 5050
```

#### Running Java application
```sh
cd authservice
./gradlew clean build
./gradlew bootRun
```

#### Start the Frontend 

```sh
cd frontend
npm install
npm start
```

#### spin up MongoDB without docker-compose:
```
docker run --name mongodb -d -p 27017:27017 -v mongodbdata:/data/db mongo:latest
```

### Connect to MongoDB

```
mongosh -u root -p cfgmla23 --authenticationDatabase admin --host localhost --port 27017
```

show registered activities:
```
db.exercises.find()
```

show registered users:
```
db.users.find()
```


## Deployment
The application is containerized using Docker and can be deployed on any platform that supports Docker containers. For AWS deployment, a GitHub Actions pipeline is configured for CI/CD.

## Security and Architecture Notes

- Auth uses cookie-backed sessions and frontend uses credentialed API requests.
- SSRF guard is enforced before route handlers in Node APIs.
- CORS is enabled/configured in Spring Security and in Node/Flask services.
- Network egress controls are defined for Kubernetes deployments in `k8s/network-policies.yml`.

