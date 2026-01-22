#!/bin/bash

echo "Setting up Simple CRM..."
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install Node.js and npm first."
    exit 1
fi

# Install root dependencies
echo "Installing root dependencies..."
npm install

# Install server dependencies
echo ""
echo "Installing server dependencies..."
cd server
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo ""
    echo "Creating .env file..."
    cp ../.env.example .env 2>/dev/null || cat > .env << EOF
DATABASE_URL="file:./dev.db"
SESSION_SECRET="change-this-to-a-random-secret-in-production"
PORT=3001
EOF
fi

# Generate Prisma client and push database schema
echo ""
echo "Setting up database..."
npx prisma generate
npx prisma db push

# Seed the database
echo ""
echo "Seeding database with sample data..."
node prisma/seed.js

cd ..

# Install client dependencies
echo ""
echo "Installing client dependencies..."
cd client
npm install

cd ..

echo ""
echo "=========================================="
echo "Setup complete!"
echo ""
echo "To start the development servers, run:"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:5173 in your browser."
echo ""
echo "Demo login credentials:"
echo "  Email: demo@example.com"
echo "  Password: demo1234"
echo "=========================================="
