import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { getEvents } from '../services/api';

const StudentDashboard = () => {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            const res = await getEvents();
            setEvents(res.data);
        } catch (error) {
            console.error("Error loading events", error);
        }
    };

    const handleRegister = (eventName) => {
        alert(`Registered for ${eventName}!`);
    };

    return (
        <Container>
            <h2 className="my-4">Campus Engagement - Student Dashboard</h2>
            <Row>
                {events.map(event => (
                    <Col md={4} key={event.id} className="mb-4">
                        <Card>
                            <Card.Body>
                                <Card.Title>{event.title}</Card.Title>
                                <Card.Subtitle className="mb-2 text-muted">
                                    {new Date(event.start_time).toLocaleDateString()}
                                </Card.Subtitle>
                                <Card.Text>
                                    {event.description}
                                    <br />
                                    <strong>Location:</strong> {event.venue_name}
                                </Card.Text>
                                <Badge bg="primary" className="me-2">{event.type}</Badge>
                                <Button variant="success" size="sm" onClick={() => handleRegister(event.title)}>
                                    Register
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

export default StudentDashboard;
