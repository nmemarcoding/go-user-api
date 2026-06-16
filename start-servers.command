#!/bin/bash

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Paths
BACKEND_DIR="/Users/nimamemarzadeh/Desktop/go-user-api/backend"
FRONTEND_DIR="/Users/nimamemarzadeh/Desktop/go-user-api/frontend"

# Function to check if port is in use
is_port_in_use() {
    lsof -i :$1 2>/dev/null | grep -q LISTEN
}

# Function to stop servers
stop_servers() {
    echo -e "${YELLOW}Stopping servers...${NC}"
    pkill -f "go run" 2>/dev/null
    pkill -f "npm start" 2>/dev/null
    pkill -9 node 2>/dev/null
    sleep 2

    # Kill any process on port 8080 if still running
    if is_port_in_use 8080; then
        lsof -i :8080 | grep -v COMMAND | awk '{print $2}' | xargs kill -9 2>/dev/null
    fi

    echo -e "${GREEN}✓ Servers stopped${NC}"
}

# Function to start servers
start_servers() {
    echo -e "${YELLOW}Starting servers...${NC}"

    # Check if ports are available
    if is_port_in_use 8080; then
        echo -e "${RED}✗ Port 8080 is already in use${NC}"
        exit 1
    fi

    if is_port_in_use 3000; then
        echo -e "${RED}✗ Port 3000 is already in use${NC}"
        exit 1
    fi

    # Start backend
    echo -e "${YELLOW}Starting backend...${NC}"
    cd "$BACKEND_DIR"
    go run main.go > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!

    # Wait for backend to be ready
    sleep 3
    if is_port_in_use 8080; then
        echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
    else
        echo -e "${RED}✗ Backend failed to start${NC}"
        cat /tmp/backend.log
        exit 1
    fi

    # Start frontend
    echo -e "${YELLOW}Starting frontend...${NC}"
    cd "$FRONTEND_DIR"
    npm start > /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!

    # Wait for frontend to be ready
    sleep 8
    if is_port_in_use 3000; then
        echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
    else
        echo -e "${RED}✗ Frontend failed to start${NC}"
        cat /tmp/frontend.log
        exit 1
    fi

    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}✓ Both servers are running!${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo -e "Backend: ${GREEN}http://localhost:8080${NC}"
    echo -e "Frontend: ${GREEN}http://localhost:3000${NC}"
}

# Main menu loop
while true; do
    clear
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  GO USER API - Server Manager${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo "1. Start both servers"
    echo "2. Stop both servers"
    echo "3. Restart both servers"
    echo "4. Check server status"
    echo "5. View backend logs"
    echo "6. View frontend logs"
    echo "7. Exit"
    echo ""
    read -p "Choose an option (1-7): " option

    case $option in
        1)
            start_servers
            echo ""
            read -p "Press Enter to continue..." -r
            ;;
        2)
            stop_servers
            echo ""
            read -p "Press Enter to continue..." -r
            ;;
        3)
            stop_servers
            sleep 2
            start_servers
            echo ""
            read -p "Press Enter to continue..." -r
            ;;
        4)
            echo ""
            if is_port_in_use 8080; then
                echo -e "${GREEN}✓ Backend is running${NC}"
            else
                echo -e "${RED}✗ Backend is stopped${NC}"
            fi
            if is_port_in_use 3000; then
                echo -e "${GREEN}✓ Frontend is running${NC}"
            else
                echo -e "${RED}✗ Frontend is stopped${NC}"
            fi
            echo ""
            read -p "Press Enter to continue..." -r
            ;;
        5)
            echo ""
            echo -e "${YELLOW}Backend logs:${NC}"
            tail -n 20 /tmp/backend.log
            echo ""
            read -p "Press Enter to continue..." -r
            ;;
        6)
            echo ""
            echo -e "${YELLOW}Frontend logs:${NC}"
            tail -n 20 /tmp/frontend.log
            echo ""
            read -p "Press Enter to continue..." -r
            ;;
        7)
            echo -e "${YELLOW}Exiting...${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}Invalid option${NC}"
            sleep 1
            ;;
    esac
done
