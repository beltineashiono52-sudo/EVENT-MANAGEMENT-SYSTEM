import React, { useState, useEffect } from 'react';
import { Container, Tabs, Tab, Form, Button, Alert, Table } from 'react-bootstrap';
import { createBooking, getEvents, submitBudget, getBudgets } from '../services/api';

const OrganizerDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const [events, setEvents] = useState([]);
    const [bookingData, setBookingData] = useState({
        title: '', description: '', venue_id: 1, start_time: '', end_time: '', type: 'social', organizer_id: user.id
    });
    const [budgetData, setBudgetData] = useState({ event_id: '', item_name: '', amount: '' });
    const [msg, setMsg] = useState({ text: '', type: '' });

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        // In a real app, filter by organizer_id
        const res = await getEvents();
        setEvents(res.data.filter(e => e.organizer_id === user.id));
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        try {
            await createBooking(bookingData);
            setMsg({ text: 'Booking request submitted!', type: 'success' });
            loadEvents();
        } catch (err) {
            setMsg({ text: err.response?.data?.message || 'Booking failed', type: 'danger' });
        }
    };

    const handleBudgetSubmit = async (e) => {
        e.preventDefault();
        try {
            await submitBudget(budgetData);
            setMsg({ text: 'Budget item submitted!', type: 'success' });
            setBudgetData({ event_id: '', item_name: '', amount: '' });
        } catch (err) {
            setMsg({ text: 'Budget submission failed', type: 'danger' });
        }
    };

    return (
        <Container>
            <h2 className="my-4">Organizer Dashboard</h2>
            {msg.text && <Alert variant={msg.type} dismissible onClose={() => setMsg({})}>{msg.text}</Alert>}

            <Tabs defaultActiveKey="events" className="mb-3">
                <Tab eventKey="events" title="My Events">
                    <Table striped bordered>
                        <thead><tr><th>Title</th><th>Date</th><th>Status</th><th>Venue</th></tr></thead>
                        <tbody>
                            {events.map(e => (
                                <tr key={e.id}>
                                    <td>{e.title}</td>
                                    <td>{new Date(e.start_time).toLocaleString()}</td>
                                    <td>{e.status}</td>
                                    <td>{e.venue_name}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Tab>
                <Tab eventKey="booking" title="Add Event">
                    
                    <Form onSubmit={handleBookingSubmit}>
                        <Form.Group className="mb-2"><Form.Label>Event Title</Form.Label><Form.Control onChange={e => setBookingData({ ...bookingData, title: e.target.value })} required /></Form.Group>
                        <Form.Group className="mb-2"><Form.Label>Venue</Form.Label>
                            <Form.Select onChange={e => setBookingData({ ...bookingData, venue_id: e.target.value })}>
                                <option value="1">Grand Hall</option>
                                <option value="2">Seminar Room 101</option>
                                <option value="3">Main Auditorium</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-2"><Form.Label>Start Time</Form.Label><Form.Control type="datetime-local" onChange={e => setBookingData({ ...bookingData, start_time: e.target.value })} required /></Form.Group>
                        <Form.Group className="mb-2"><Form.Label>End Time</Form.Label><Form.Control type="datetime-local" onChange={e => setBookingData({ ...bookingData, end_time: e.target.value })} required /></Form.Group>
                        <Button type="submit">Request Booking</Button>
                    </Form>
                </Tab>
                <Tab eventKey="budget" title="Submit Budget">
                    <Form onSubmit={handleBudgetSubmit}>
                        <Form.Group className="mb-2"><Form.Label>Select Event</Form.Label>
                            <Form.Select onChange={e => setBudgetData({ ...budgetData, event_id: e.target.value })} required>
                                <option value="">Select Event...</option>
                                {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-2"><Form.Label>Item Name</Form.Label><Form.Control onChange={e => setBudgetData({ ...budgetData, item_name: e.target.value })} required /></Form.Group>
                        <Form.Group className="mb-2"><Form.Label>Amount (KES)</Form.Label><Form.Control type="number" onChange={e => setBudgetData({ ...budgetData, amount: e.target.value })} required /></Form.Group>
                        <Button type="submit">Submit Budget Item</Button>
                    </Form>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default OrganizerDashboard;
