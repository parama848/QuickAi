// import { response } from "express";
// import OpenAI from "openai";
// import sql from "../configs/db.js";
// import { clerkClient } from "@clerk/express";

// const AI = new OpenAI({
//   apiKey: process.env.GEMINI_API_KEY,
//   baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
// });

// export const generateArticle = async (req, res) => {
//   try {
//     const userId = req.auth.userId;
//     const { prompt, length } = req.body;
//     const plan = req.plan;
//     const free_usage = req.free_usage;

//     if (plan !== "premium" && free_usage >= 10) {
//       return res.json({
//         success: false,
//         message: "Limit reached. Upgrade to continue.",
//       });
//     }

//     const response = await AI.chat.completions.create({
//       model: "gemini-2.0-flash",
//       messages: [{ 
//         role: "user",
//          content: prompt,
//          },
//         ],
//       temperature: 0.7,
//       max_tokens: length,
//     });

//     const content = response.choices[0].message.content;

//     await sql`
//       INSERT INTO creations (user_id, prompt, content, type)
//       VALUES (${userId}, ${prompt}, ${content}, 'article')`;

//     if (plan !== "premium") {
//       await clerkClient.users.updateUserMetadata(userId, {
//         privateMetadata: { free_usage: free_usage + 1 },
//       });
//     }
//     res.json({ success: true, content });
    
//   } catch (error) {
//     console.error(error.message);
//     res.json({ success: false, message: error.message });
//   }
// };



import OpenAI from "openai";
import sql from "../configs/db.js";
import { clerkClient } from "@clerk/express";
import axios from 'axios'
import {v2 as cloudinary} from 'cloudinary'
import FormData from "form-data";
import fs from 'fs'
import pdf from 'pdf-parse/lib/pdf-parse.js'


const AI = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

export const generateArticle = async (req, res) => {
  try {
    // const userId = req.auth.userId; 
    const {userId} = req.auth();
    const { prompt, length } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage; //||0

    // console.log("GenerateArticle Debug:", {
    //   userId,
    //   prompt,
    //   length,
    //   plan,
    //   free_usage
    // });

    // Validate prompt
    if (!prompt || !length) {
      return res.status(400).json({ success: false, message: "Prompt and length are required" });
    }

    // Check free limit
    if (plan !== "premium" && free_usage >= 120) {
      return res.json({
        success: false,
        message: "Limit reached. Upgrade to continue.",
      });
    }

    // Call Gemini API
    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ 
        role: "user",
        content: prompt,
       }],
      temperature: 0.7,
      max_tokens: length,
    });

    // console.log("Gemini API Raw Response:", response);

    // const content = response.choices?.[0]?.message?.content || "";
    const content = response.choices[0].message.content

    // if (!content) {
    //   return res.json({ success: false, message: "No content generated from AI" });
    // }

    // Save to database
    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'article')`;

    // Update free usage
    if (plan !== "premium") {
      await clerkClient.users.updateUserMetadata(userId, {
        privateMetadata: {
           free_usage: free_usage + 1
           }
      })
    }

    res.json({ success: true, content });

  } catch (error) {
    console.error("GenerateArticle Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// generateBlogTitle
export const generateBlogTitle = async (req, res) => {
  try {
    const { userId }= req.auth(); 
    const { prompt,length } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage; //||0

  
    // Check free limit
    if (plan !== "premium" && free_usage >= 100) {
      return res.json({
        success: false,
        message: "Limit reached. Upgrade to continue.",
      });
    }

    // Call Gemini API
    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{
         role: "user",
         content: prompt,
         }],
      temperature: 0.7,
      max_tokens: 100,
    });

    // console.log("Gemini API Raw Response:", response);

    const content = response.choices[0].message.content;

    if (!content) {
      return res.json({ success: false, message: "No content generated from AI" });
    }

    // Save to database
    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'blog-title')`;

    // Update free usage
    if (plan !== "premium") {
      await clerkClient.users.updateUserMetadata(userId, {
        privateMetadata: { free_usage: free_usage + 1 },
      });
    }

    res.json({ success: true, content });

  } catch (error) {
    console.error("GenerateArticle Error:", error);
    res.json({ success: false, message: error.message });
  }
};


// generate image

export const generateImage = async (req, res) => {
  try {
    const { userId }= req.auth(); 
    const { prompt, publish } = req.body;
    const plan = req.plan;

    // Check free limit
    if (plan !== 'premium') {
      return res.json({
        success: false,
        message: "This feature is only available for premium subscription"
      });
    }

    //api for image generator ai  using clipdrop
    const formData = new FormData()
    formData.append('prompt', prompt) 
    const {data} = await axios.post("https://clipdrop-api.co/text-to-image/v1", formData,{
      headers: {
         'x-api-key': process.env.CLIPDROP_API_KEY,
        },
      responseType:"ArrayBuffer",
    })

    // getting image from the response
    const base64Image = `data:image/png;base64,${Buffer.from(data, 'binary').toString('base64')}`;

    // upload to cloudinary  storage
    const {secure_url} = await cloudinary.uploader.upload(base64Image);

  
    // Save to database
    await sql`
      INSERT INTO creations (user_id, prompt, content, type, publish)
      VALUES (${userId}, ${prompt}, ${secure_url}, 'image', ${publish ?? false })`;


    res.json({ success: true, content:secure_url });

  } catch (error) {
    console.error("GenerateArticle Error:", error);
    res.json({ success: false, message: error.message });
  }
};



// remove bacground
export const removeImageBackground = async (req, res) => {
  try {
    const userId = req.userId; 
    const image = req.file;
    const plan = req.plan;

    // Check free limit
    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for premium subscription",
      });
    }

    

    // cloudinary 
    const {secure_url} = await cloudinary.uploader.upload(image.path,{
      transformation: [
        {
          effect: 'background_removal',
          background_removal: 'remove_the_background'
        }
      ]
    });

  
    // Save to database
    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Remove background from image', ${secure_url}, 'image')`;


    res.json({ success: true, content:secure_url });

  } catch (error) {
    console.error("GenerateArticle Error:", error);
    res.json({ success: false, message: error.message });
  }
};



// remove object
export const removeImageObject = async (req, res) => {
  try {
    const userId = req.userId; 
    const {object} = req.body;
    const image = req.file;
    const plan = req.plan;


    // Check free limit
    if(plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for premium subscription",
      });
    }

    

    // cloudinary 
    const {public_id} = await cloudinary.uploader.upload(image.path);
  

    //remove object
    const imageUrl = cloudinary.url(public_id,{
      transformation: [{effect:`gen_remove:${object}`}],
      resource_type: 'image'
    })
    // Save to database
    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${`Removed ${object} from image`}, ${imageUrl}, 'image')`;


    res.json({ success: true, content:imageUrl });

  } catch (error) {
    console.error("GenerateArticle Error:", error);
    res.json({ success: false, message: error.message });
  }
};

// review resume

export const resumeReview = async (req, res) => {
  try {
    const userId = req.userId; 
    const resume = req.file;
    const plan = req.plan;


    // Check free limit
    if(plan !== "premium" && plan !== "free") {
      return res.json({
        success: false,
        message: "This feature is only available for premium subscription",
      });
    }
   

    if(resume.size > 5 * 1024 * 1024){  //5*1024*1024 is logic for (5MB)
       return res.json({success:false, message:"Resume file size exceeds allowed size (5MB)."})
    }

    const dataBuffer = fs.readFileSync(resume.path)
    const pdfData = await pdf(dataBuffer)

    //generate prompt
    const prompt = `Review the following resume and provide constructive feedback on its strengths, weakness, and areas for improvement. Resume Content:\n\n${pdfData.text}`

    // calling gemini ai
      const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = response.choices[0].message.content;

   
    // Save to database
    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId},'Review the uploaded resume', ${content}, 'resume-review')`;


    res.json({ success: true, content });

  } catch (error) {
    console.error("GenerateArticle Error:", error);
    res.json({ success: false, message: error.message });
  }
};

