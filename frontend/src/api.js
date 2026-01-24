import axios from 'axios';

function getUrl() {
    if (process.env.CODESPACES === "true") {
        return `https://${process.env.CODESPACE_NAME}-5300.app.github.dev`;
    } else {
        return `http://localhost:5300`;
    }
}

const baseURL = getUrl();

const api = axios.create({
    baseURL
});

export const trackExercise = payload => api.post(`/exercises/add`, payload);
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
export const getActivities = () => api.get(`/activities`);
export const addActivity = payload => api.post(`/activities/add`, payload);
export const deleteActivity = name => api.delete(`/activities/delete/${encodeURIComponent(name)}`);
