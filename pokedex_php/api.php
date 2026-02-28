<?php

header('Content-Type: application/json');

$baseUrl = "https://pokeapi.co/api/v2";

$action = $_GET['action'] ?? '';

if ($action === 'list') {

    $limit  = intval($_GET['limit'] ?? 20);
    $offset = intval($_GET['offset'] ?? 0);

    $url = "$baseUrl/pokemon?limit=$limit&offset=$offset";
    echo file_get_contents($url);
    exit;

}

if ($action === 'detail') {

    $url = $_GET['url'] ?? '';

    if (!$url) {
        echo json_encode(['error' => 'URL requerida']);
        exit;
    }

    echo file_get_contents($url);
    exit;

}

echo json_encode(['error' => 'Acción no válida']);
?>