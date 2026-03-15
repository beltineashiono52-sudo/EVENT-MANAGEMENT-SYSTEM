<?php
// backend/api/bookings.php

require_once '../config.php';

header("Content-Type: application/json");

$method = $_SERVER['REQUEST_METHOD'];

// Helper to check availability
function checkAvailability($pdo, $venue_id, $start_time, $end_time)
{
    $query = "SELECT id FROM events 
              WHERE venue_id = :venue_id 
              AND status != 'rejected'
              AND (
                  (start_time <= :start_time AND end_time > :start_time) OR
                  (start_time < :end_time AND end_time >= :end_time) OR
                  (start_time >= :start_time AND end_time <= :end_time)
              )";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':venue_id', $venue_id);
    $stmt->bindParam(':start_time', $start_time);
    $stmt->bindParam(':end_time', $end_time);
    $stmt->execute();
    return $stmt->rowCount() === 0;
}

if ($method === 'GET') {
    // List events (optionally filter by user or venue)
    $venue_id = isset($_GET['venue_id']) ? $_GET['venue_id'] : null;

    $query = "SELECT e.*, v.name as venue_name, u.username as organizer_name 
              FROM events e
              JOIN venues v ON e.venue_id = v.id
              JOIN users u ON e.organizer_id = u.id";

    if ($venue_id) {
        $query .= " WHERE e.venue_id = :venue_id";
    }

    $query .= " ORDER BY e.start_time ASC";

    $stmt = $pdo->prepare($query);
    if ($venue_id) {
        $stmt->bindParam(':venue_id', $venue_id);
    }
    $stmt->execute();
    $events = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($events);

} elseif ($method === 'POST') {
    // Create new booking
    $data = json_decode(file_get_contents("php://input"));

    if (!isset($data->title) || !isset($data->organizer_id) || !isset($data->venue_id) || !isset($data->start_time) || !isset($data->end_time) || !isset($data->type)) {
        http_response_code(400);
        echo json_encode(["message" => "Missing required fields"]);
        exit;
    }

    if ($data->start_time >= $data->end_time) {
        http_response_code(400);
        echo json_encode(["message" => "End time must be after start time"]);
        exit;
    }

    if (!checkAvailability($pdo, $data->venue_id, $data->start_time, $data->end_time)) {
        http_response_code(409); // Conflict
        echo json_encode(["message" => "Scheduling Conflict: Venue is already booked for this time slot."]);
        exit;
    }

    $query = "INSERT INTO events (title, description, organizer_id, venue_id, start_time, end_time, type, status) 
              VALUES (:title, :description, :organizer_id, :venue_id, :start_time, :end_time, :type, 'pending')";

    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':title', $data->title);
    $stmt->bindParam(':description', $data->description);
    $stmt->bindParam(':organizer_id', $data->organizer_id);
    $stmt->bindParam(':venue_id', $data->venue_id);
    $stmt->bindParam(':start_time', $data->start_time);
    $stmt->bindParam(':end_time', $data->end_time);
    $stmt->bindParam(':type', $data->type);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "Booking request submitted successfully."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to create booking."]);
    }
} else {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed"]);
}
?>