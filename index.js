import express from "express";
import db from "./db/index.js";
import { usertable ,userSession} from "./db/schema.js";
import { eq } from "drizzle-orm";

import userRouter from './router/user.router.js'
import { error } from "console";

const app = express();
const port = 8000;

app.get("/", (req, res) => {
  console.log("Basic api welcome API");
  return res.json({ 
    status: "server is running",
    message:"re this is running"
   });
});

app.use(express.json())
try {
  app.use(async function(req,rep,next){
   const tokenheader = req.headers[`authroziation`]
   if(!tokenheader){
    return next();
   }

   if(!tokenheader.startsWith('Bearer')){
    return res.status(400).json({error:`authorization head must start with bearer`})


   }

   const token = tokenheader.split('')[1]
   const decode = Jwt.verify(token,process.env.Jwt_Token,{expiresIN:`1m`})
   req.user = decode;
        next();


})
} catch (error) {
  next()
}

app.use(`/users`,userRouter)

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
