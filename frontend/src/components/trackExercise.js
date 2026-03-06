import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import IconButton from '@material-ui/core/IconButton';
import DirectionsRunIcon from '@material-ui/icons/DirectionsRun';
import BikeIcon from '@material-ui/icons/DirectionsBike';
import PoolIcon from '@material-ui/icons/Pool';
import FitnessCenterIcon from '@material-ui/icons/FitnessCenter';
import OtherIcon from '@material-ui/icons/HelpOutline';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState({
    exerciseType: '',
    description: '',
    duration: 0,
    date: new Date(),
  });
  const [message, setMessage] = useState('');
 
  const onSubmit = async (e) => {
    e.preventDefault();

    // Extract username from currentUser object
    const username = currentUser?.username || currentUser?.id || currentUser;
    
    const dataToSubmit = {
      username: username,
      ...state,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);

      setState({
        exerciseType: '',
        description: '',
        duration: 0,
        date: new Date(),
      });

      setMessage('Activity logged successfully! Well done!');
      setTimeout(() => setMessage(''), 2000);

    } catch (error) {
      console.error('There was an error logging your activity!', error);
    }
  };

  return (
    <div>
      <h3>Track exercise</h3>
      <Form onSubmit={onSubmit} style={{ maxWidth: '400px', margin: 'auto' }}>

        <Form.Group controlId="formDate" className="form-margin">
          <Form.Label>Date:</Form.Label>
          <DatePicker
            selected={state.date}
            onChange={(date) => setState({ ...state, date })}
            dateFormat="yyyy/MM/dd"
          />
        </Form.Group>
        <div style={{ marginBottom: '20px' }}>
          <IconButton color={state.exerciseType === 'Running' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Running' })}>
            <DirectionsRunIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Skipping' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Skipping' })}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path fill="currentColor" d="M7.5 6.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM17 6c-.6 0-1 .4-1 1s.4 1 1 1c.6 0 1-.4 1-1s-.4-1-1-1zM6.2 12.7c.6-.2 1.8-.6 3-1.1 1.3-.5 2.1-1 2.8-1.6.8-.6 1.4-1.3 1.8-2 .3-.6.5-1 .8-1.5h1l.2.9c.1.5.3 1 .6 1.6.5 1 1.3 1.8 2.4 2.3.4.2.8.4 1.2.6-.7.4-1.6.9-2.6 1.2-1.5.6-2.8.8-3.8.9-.9.1-1.6.1-2.2.2-.6.1-1 .2-1.2.5-.2.3-.3.7-.2 1.1.1.3.3.6.6.9.2.2.5.4.8.5-.6.1-1.2.1-1.9.1-1.8 0-3.5-.4-4.8-1.2-1.4-.9-2-2.1-1.8-3.6.2-1.4 1.1-2.3 2.3-2.6zM9.5 15.5c.2.3.5.5.9.6.3.1.8.1 1.4.1.9 0 1.9-.1 3.1-.4 1.2-.3 2.3-.8 3.2-1.4.6-.4 1.1-.8 1.5-1.1.2.4.3.8.3 1.1 0 1.1-.6 2.1-1.8 2.9-1.2.9-2.9 1.5-4.9 1.6-1 .1-2.1 0-3.2-.3-.6-.2-1.1-.5-1.5-.9.2-.1.4-.3.6-.6z" />
            </svg>
          </IconButton>
          <IconButton color={state.exerciseType === 'Cycling' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Cycling' })}>
            <BikeIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Swimming' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Swimming' })}>
            <PoolIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Gym' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Gym' })}>
            <FitnessCenterIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Other' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Other' })}>
            <OtherIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Yoga' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Yoga' })}>
            <OtherIcon fontSize="large" />
          </IconButton>
        </div>
        <Form.Group controlId="description" style={{ marginBottom: '20px' }}>
          <Form.Label>Description:</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            required
            value={state.description}
            onChange={(e) => setState({ ...state, description: e.target.value })}
          />
        </Form.Group>
        <Form.Group controlId="duration" style={{ marginBottom: '40px' }}>
          <Form.Label>Duration (in minutes):</Form.Label>
          <Form.Control
            type="number"
            required
            value={state.duration}
            onChange={(e) => setState({ ...state, duration: e.target.value })}
          />
        </Form.Group>
        <Button variant="success" type="submit">
          Save activity
        </Button>
      </Form>
      {message && <p style={{ color: 'green' }}>{message}</p>}
    </div>
  );
};

export default TrackExercise;
