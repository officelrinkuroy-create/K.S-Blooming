/**
 * Main Express + Vite Server
 * Brand: K.S Blooming Beauty
 * Production Ready
 */


import "dotenv/config";

import path from "path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import helmet from "helmet";
import morgan from "morgan";


import {
  createServer as createViteServer
} from "vite";



// =========================
// DATABASE
// =========================

import {
  connectDB,
  getDBStatus,
  disconnectDB
} from "./server/config/db";




// =========================
// ROUTES
// =========================

import authRoutes from "./server/routes/authRoutes";
import productRoutes from "./server/routes/productRoutes";
import categoryRoutes from "./server/routes/categoryRoutes";
import cartRoutes from "./server/routes/cartRoutes";
import wishlistRoutes from "./server/routes/wishlistRoutes";
import orderRoutes from "./server/routes/orderRoutes";
import paymentRoutes from "./server/routes/paymentRoutes";
import couponRoutes from "./server/routes/couponRoutes";
import bannerRoutes from "./server/routes/bannerRoutes";
import reviewRoutes from "./server/routes/reviewRoutes";
import notificationRoutes from "./server/routes/notificationRoutes";
import adminRoutes from "./server/routes/adminRoutes";





// =========================
// ENV CHECK
// =========================

if(!process.env.JWT_SECRET){

 console.error(
  "❌ JWT_SECRET missing in .env"
 );

 process.exit(1);

}



console.log(
"✅ JWT SECRET LOADED"
);







async function startServer(){


const app = express();


const PORT =
Number(process.env.PORT) || 3000;




// =========================
// DATABASE CONNECT
// =========================


const dbConnected =
await connectDB();


if(!dbConnected){

console.error(
"❌ MongoDB connection failed"
);

process.exit(1);

}






// =========================
// SECURITY
// =========================


app.use(

helmet({

crossOriginResourcePolicy:false,

contentSecurityPolicy:false

})

);





// =========================
// GLOBAL MIDDLEWARE
// =========================


app.use(
compression()
);



app.use(
morgan("dev")
);





app.use(

cors({

origin:true,

credentials:true

})

);





app.use(

express.json({

limit:"10mb"

})

);



app.use(

express.urlencoded({

extended:true,

limit:"10mb"

})

);



app.use(
cookieParser()
);







// =========================
// HEALTH CHECK
// =========================


app.get(

"/api/health",

(req,res)=>{


res.json({

success:true,

brand:
"K.S Blooming Beauty",

server:
"running",

database:
getDBStatus(),

time:
new Date()

});


}

);








// =========================
// API ROUTES
// =========================


app.use(

"/api/auth",

authRoutes

);



app.use(

"/api/products",

productRoutes

);



app.use(

"/api/categories",

categoryRoutes

);



app.use(

"/api/cart",

cartRoutes

);



app.use(

"/api/wishlist",

wishlistRoutes

);



app.use(

"/api/orders",

orderRoutes

);



app.use(

"/api/payments",

paymentRoutes

);



app.use(

"/api/coupons",

couponRoutes

);



app.use(

"/api/banners",

bannerRoutes

);



app.use(

"/api/reviews",

reviewRoutes

);



app.use(

"/api/notifications",

notificationRoutes

);



app.use(

"/api/admin",

adminRoutes

);








// =========================
// API NOT FOUND
// =========================


app.use(

"/api",

(req,res)=>{


res.status(404).json({

success:false,

message:
"API route not found"

});


}

);









// =========================
// VITE DEVELOPMENT
// =========================


if(

process.env.NODE_ENV !== "production"

){



const vite =

await createViteServer({

server:{

middlewareMode:true

},


appType:"spa"


});



app.use(
vite.middlewares
);


}







// =========================
// PRODUCTION BUILD
// =========================


if(

process.env.NODE_ENV === "production"

){


const distPath =
path.resolve(
"dist"
);



app.use(

express.static(
distPath
)

);



app.get(

"*",

(req,res)=>{


res.sendFile(

path.join(

distPath,

"index.html"

)

);


}

);


}








// =========================
// ERROR HANDLER
// =========================


app.use(

(
err:any,

req:express.Request,

res:express.Response,

next:express.NextFunction

)=>{


console.error(

"SERVER ERROR:",

err

);



res.status(500).json({

success:false,

message:
err.message ||
"Internal Server Error"

});


}

);








// =========================
// START SERVER
// =========================


const server =

app.listen(

PORT,

"0.0.0.0",

()=>{


console.log(`

================================

🚀 K.S Blooming Beauty Server

PORT:
${PORT}


DATABASE:

${JSON.stringify(
getDBStatus(),
null,
2
)}


JWT:
ACTIVE


================================

`);

}

);








// =========================
// SHUTDOWN
// =========================


process.on(

"SIGINT",

async()=>{


console.log(
"Stopping server..."
);


server.close();


await disconnectDB();


process.exit(0);


}

);



}



startServer();