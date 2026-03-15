import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Badge, Alert } from 'react-bootstrap';
import { getBudgets, updateBudgetStatus } from '../services/api';

const FinanceDashboard = () => {
    const [budgets, setBudgets] = useState([]);
    const [msg, setMsg] = useState({ text: '', type: '' });

    useEffect(() => {
        loadBudgets();
    }, []);

    const loadBudgets = async () => {
        try {
            const res = await getBudgets();
            setBudgets(res.data);
        } catch (error) {
            console.error("Error loading budgets", error);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await updateBudgetStatus(id, status);
            setMsg({ text: `Budget ${status}`, type: 'success' });
            loadBudgets();
        } catch (err) {
            setMsg({ text: `Failed to ${status} budget`, type: 'danger' });
        }
    };

    return (
        <Container>
            <h2 className="my-4">Finance Office Dashboard</h2>
            {msg.text && <Alert variant={msg.type} dismissible onClose={() => setMsg({})}>{msg.text}</Alert>}

            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Event</th>
                        <th>Organizer</th>
                        <th>Item</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {budgets.map(b => (
                        <tr key={b.id}>
                            <td>{b.event_title}</td>
                            <td>{b.organizer_name}</td>
                            <td>{b.item_name}</td>
                            <td>KES {b.amount}</td>
                            <td>
                                <Badge bg={b.status === 'approved' ? 'success' : b.status === 'rejected' ? 'danger' : 'warning'}>
                                    {b.status}
                                </Badge>
                            </td>
                            <td>
                                {b.status === 'pending' && (
                                    <>
                                        <Button variant="success" size="sm" className="me-2" onClick={() => handleStatusUpdate(b.id, 'approved')}>Approve</Button>
                                        <Button variant="danger" size="sm" onClick={() => handleStatusUpdate(b.id, 'rejected')}>Reject</Button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                    {budgets.length === 0 && <tr><td colSpan="6" className="text-center">No budget requests found.</td></tr>}
                </tbody>
            </Table>
        </Container>
    );
};

export default FinanceDashboard;
