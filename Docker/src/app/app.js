import express from "express";
const app = express();
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Server is running successfully."
    });
});

app.get("/api/health",(req,res)=>{
    res.status(200).json({
        message:"Successfully get the endpoint of /api/health"
    })
})
export default app;
//# sourceMappingURL=app.js.map