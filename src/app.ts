import express, { Application} from "express";
import auth from './routes/auth';
import health from './routes/health';
import cors from 'cors';

const app: Application = express();

app.use(cors());
app.use(express.json());


app.use("/auth", auth);
app.use("/health", health)
export default app;