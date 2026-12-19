import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema=z.object({attemptId:z.string().min(1).max(100),deviceId:z.string().min(1).max(200)});
export async function POST(req:Request){
 try{
  const {attemptId,deviceId}=schema.parse(await req.json());
  const updated=await prisma.attempt.updateMany({
   where:{id:attemptId,deviceId,status:"IN_PROGRESS",evaluation:{isActive:true,isDeleted:false}},
   data:{lastSeenAt:new Date()}
  });
  return NextResponse.json({ok:updated.count===1},{status:updated.count===1?200:404});
 }catch{return NextResponse.json({ok:false},{status:400});}
}
