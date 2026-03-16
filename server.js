require('dotenv').config(); // Unlocks our secret .env file
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose'); // The MongoDB Engine

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

// 1. Connect to the Cloud Database using your secret URL
mongoose.connect(process.env.MONGO_URI)

// 2. The "Struct" (Schema): Defining the strict rules for our data
const orderSchema = new mongoose.Schema({
    pickup: { type: String, required: true },
    dropoff: { type: String, required: true },
    item: { type: String, required: true },
    phone: { type: String, required: true },
    status: { type: String, default: "Pending Rider" },
    createdAt: { type: Date, default: Date.now }
});

// Create the Model
const Order = mongoose.model('Order', orderSchema);

// 3. Receive an order and save it to the cloud
app.post('/order', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save(); // This sends it to MongoDB!
        
        console.log("🔔 CLOUD: New Order Saved!");
        res.status(200).json({ message: "Order secured in the cloud! Dispatching..." });
    } catch (error) {
        res.status(500).json({ message: "Error saving order." });
    }
});

// 4. Send all pending cloud orders to the Rider Dashboard
app.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find(); // Fetches all orders from MongoDB
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Error fetching orders." });
    }
});

// 5. Update an order's status in the cloud when a rider accepts
app.post('/accept', async (req, res) => {
    try {
        const jobId = req.body.id;
        // Find the job by its unique Cloud ID and update its status
        await Order.findByIdAndUpdate(jobId, { status: "Accepted - Rider En Route" });
        
        console.log(`✅ CLOUD: Job ${jobId} Accepted!`);
        res.status(200).json({ message: "Job locked to you!" });
    } catch (error) {
        res.status(500).json({ message: "Error updating job." });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on Port ${PORT}`);
});