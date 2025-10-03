import express from "express";


import db from "../db/index.js";
import { usertable ,userSession} from "../db/schema.js";
import { eq } from "drizzle-orm";
import { error } from "console";
import { randomBytes,createHmac } from "node:crypto";
import { table } from "node:console";
import jwt from "jsonwebtoken"

const router = express.Router();

router.patch('/',async(req,rep)=>{
    const user = req.user
    if(!user){
        return res.status(401).json({error:`you are not log in`})
    }
    const {name} = req.body;
    await db.update(usertable).set({name}).where(eq(userstable.id,user.id))
    return res.status(200).json({message:`success`})
})

router.get(`/`, async(req,rep)=>{
    const sessionId = req.headers[`session-id`]
    if(!sessionId){
        return rep.status(401).json({error:`you dont have session id`})
        
    }
      const [data] = await db
        .select({id:userSession.id,
            userId:userSession.userId,
            name:usertable.name,
            email:usertable.email,
        }).
        from(userSession).rightJoin(usertable,eq(userSession.id,userSession.userId))

        .where((table)=>eq(table.id,sessionId))

        if(!data){
             return rep.status(401).json({error:`you dont have session id`})

        }
})

router.post(`/signup`, async(req ,rep)=>{
    const {name,email,password} = req.body;
    const [existingUser] = 
    await db
        .select({email:userstable.email})
        .from(userstable)
        .where(table=> eq(table.email,email))
    if (existingUser){
        return resizeBy.json({error:`user with email ${email} alerday exists`})
    }

    const salt = randomBytes(256).toString(`hex`)

    const hasedpassword = createHmac(`sha256`,salt).update(password).digest(`hex`)

    await db.insert(userstable).values({
        name,
        email,
        password : hasedpassword,
        salt,
    })
    .returning({id:userstable.id});
    return rep.status(201).json({status:`success`,data:{userId:userstable.id}})
})

router.post(`/login`,async(req,res)=>{
     const {email,password} = req.body;
    const [existingUser] = 
    await db
        .select({email:usertable.email,
            id:usertable.id,
            salt:usertable.salt,
            password:usertable.password
        })
        .from(userstable)
        .where(table=> eq(table.email,email))

        if(!existingUser){
            return res.status(404).json({error:`user with ${email} does not exixit`})
        }

        const salt = existingUser.usertable
        const existingHash = existingUser.password
        const newHash =  createHmac(`sha256`,salt).update(password).digest(`hex`)
      if(newHash !==existingHash){
        return res.status(401).json({error:`invalid password`})
      }
      const payload = {
        id: existingUser.id,
        email:existingUser.email,
        name:existingUser.name
      }
      const token = jwt.sign(payload,process.env.Jwt_Token)
      return res.json({status:`success`,token})
})

export default router;