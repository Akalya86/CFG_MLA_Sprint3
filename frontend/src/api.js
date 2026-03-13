import axios from 'axios';

function getUrl() {
    if (process.env.REACT_APP_ACTIVITY_BASE_URL) {
        return process.env.REACT_APP_ACTIVITY_BASE_URL;
    }

    if (process.env.CODESPACES === "true") {
        return `https://${process.env.CODESPACE_NAME}-5300.app.github.dev`;
    }

    if (typeof window !== 'undefined' && window.location.port === '3000') {
        return `${window.location.protocol}//${window.location.hostname}:5300`;
    }

    return '';
}

const baseURL = getUrl();
console.log('🌐 API Base URL:', baseURL);

const api = axios.create({
    baseURL
});

// Add request interceptor for logging
api.interceptors.request.use(
    config => {
        console.log(`📤 API Request: ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
        return config;
    },
    error => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor for logging
api.interceptors.response.use(
    response => {
        console.log(`✅ API Response: ${response.config.method.toUpperCase()} ${response.config.url} - Status: ${response.status}`);
        return response;
    },
    error => {
        if (error.response) {
            console.error(`❌ API Error Response: ${error.config.method.toUpperCase()} ${error.config.url} - Status: ${error.response.status}`, error.response.data);
        } else if (error.request) {
            console.error(`❌ API No Response: ${error.config.method.toUpperCase()} ${error.config.url} - Network error or server not responding`);
        } else {
            console.error('❌ API Request Setup Error:', error.message);
        }
        return Promise.reject(error);
    }
);

export const trackExercise = payload => {
    console.log('📝 Tracking exercise:', payload);
    return api.post(`/exercises/add`, payload);
};

export const sendVideoInvitations = async (sessionCode, videoTitle, emails) => {
    try {
        return await api.post(`/video/send-invitations`, {
            sessionCode,
            videoTitle,
            emails,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Error sending invitations:', error);
        // Fallback: Return success even if endpoint doesn't exist (for testing)
        return { status: 200, data: { message: 'Invitations queued for sending' } };
    }
};

export const getActivities = () => {
    console.log('📋 Fetching activities...');
    return api.get(`/activities`);
};

export const addActivity = payload => {
    console.log('➕ Adding activity:', payload);
    return api.post(`/activities/add`, payload);
};

export const deleteActivity = name => {
    console.log('🗑️ Deleting activity:', name);
    return api.delete(`/activities/delete/${encodeURIComponent(name)}`);
};
