// // main file of our backend server
// import express from 'express'
// import cors from 'cors'
// import 'dotenv/config'  // using this we can use environment variable in this backend server
// import { clerkMiddleware, requireAuth } from '@clerk/express'
// import aiRouter from './routes/aiRoutes.js'

// const app = express()

// //add middleware
// app.use(cors())        // all the request will be passed using cors
// app.use(express.json());    // all the request will be passed using json method   
// app.use(clerkMiddleware())

// // create route
// app.get('/',(req,res)=>res.send('Server is Live!'))  // whenever we hit this path this arrow function will execute  "this is public "

// app.use(requireAuth()) // this make the route protected only logged in user can access the route

// app.use('/api/ai', aiRouter)

// // create port number where we can start our server
// const PORT = process.env.PORT || 3000;  // use which port is having in environement variable else run in port 3000


// // start express app in this port number
// app.listen(PORT, ()=>{
//     console.log("Server is running on port", PORT);
    
// })



// main file of our backend server
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { clerkMiddleware, requireAuth } from '@clerk/express';
import aiRouter from './routes/aiRoutes.js';
import connectCloudinary from './configs/cloudinary.js';
import dotenv from 'dotenv';
import FormData from 'form-data';
import userRouter from './routes/userRoutes.js';
import { v2 as cloudinary } from "cloudinary";


// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,  // 👈 this one is missing in your setup
});

dotenv.config();
const app = express();

await connectCloudinary();

// Middleware
app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

// Public route
app.get('/', (req, res) => res.send('Server is Live!'));

// Protect all routes after this point logged user can access
app.use(requireAuth());

// AI Routes
app.use('/api/ai', aiRouter);
app.use('/api/ai', userRouter);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
