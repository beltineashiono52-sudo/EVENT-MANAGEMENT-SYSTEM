import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table } from 'react-bootstrap';
import { getReports } from '../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const res = await getReports();
            setStats(res.data);
        } catch (error) {
            console.error("Error loading reports", error);
        }
    };

    if (!stats) return <Container className="mt-4"><p>Loading analytics...</p></Container>;

    return (
        <Container>
            <h2 className="my-4">Admin Dashboard & Analytics</h2>

            <Row className="mb-4">
                <Col md={3}>
                    <Card className="text-center text-white bg-primary mb-3">
                        <Card.Header>Total Events</Card.Header>
                        <Card.Body>
                            <Card.Title as="h1">{stats.total_events}</Card.Title>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="text-center text-white bg-warning mb-3">
                        <Card.Header>Pending Events</Card.Header>
                        <Card.Body>
                            <Card.Title as="h1">{stats.pending_events}</Card.Title>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="text-center text-white bg-success mb-3">
                        <Card.Header>Approved Budget</Card.Header>
                        <Card.Body>
                            <Card.Title as="h1">KES {stats.total_budget}</Card.Title>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="text-center text-white bg-info mb-3">
                        <Card.Header>Active Users</Card.Header>
                        <Card.Body>
                            <Card.Title as="h1">{stats.total_users}</Card.Title>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <h3>Venue Utilization</h3>
            <Table striped bordered className="mt-3">
                <thead>
                    <tr>
                        <th>Venue Name</th>
                        <th>Total Bookings</th>
                    </tr>
                </thead>
                <tbody>
                    {stats.venue_stats.map((v, idx) => (
                        <tr key={idx}>
                            <td>{v.name}</td>
                            <td>{v.event_count}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </Container>
    );
};

export default AdminDashboard;
