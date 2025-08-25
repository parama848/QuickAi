
// getting all the creations for purticular users
export const getUserCreations = async(req,res)=>{
    try {
        const userId = req.auth.userId;  // userid

        const creations = await sql`SELECT * FROM creations WHERE user_id = ${userId} ORDER BY created_at DESC`;

        res.json({success:true, creations});
    } catch (error) {
        res.json({success:false, message:error.message})
    }
}

// publish the users created data
export const getPublishedCreations = async(req,res)=>{
    try {
        
        const creations = await sql`
        SELECT * FROM creations WHERE user_id = true ORDER BY created_at DESC`;

        res.json({success:true, creations});
    } catch (error) {
        res.json({success:false, message:error.message})
    }
}


// like and unlike the published data
export const toggleLikeCreation = async(req,res)=>{
    try {
        
        const userId = req.auth.userId;
        const {id} = req.body;

        // fetch the creations using the id
        const [creation] = await sql`
        SELECT * FROM creations WHERE id = ${id}`

        if(!creations){
            return res.json({success: false, message: "Creation not found"})
        }

        const currentLikes = creation.likes;
        const userIdStr = userId.toString();
        let updatedLikes;
        let message;

        if(currentLikes.includes(userIdStr)){
            updatedLikes = currentLikes.filter((user)=>user !== userIdStr);
            message = 'Creation Unliked'
        }
        else{
            updatedLikes = [...currentLikes, userIdStr]
            message = 'Creation Liked'
        }
  
        const formattedArray = `{${updatedLikes.json(',')}}`



        await sql`UPDATE creations SET likes = ${formattedArray}::text[] WHERE id = ${id}`;

        res.json({success:true, message});
    } catch (error) {
        res.json({success:false, message:error.message})
    }
}
