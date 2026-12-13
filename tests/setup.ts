import { connectDB, disconnectDB} from "../src/core/config/database";

beforeAll(async () => {
    console.log('Run once before tests');
   await connectDB();

});

afterAll(async () => {
    console.log('Run once after tests');
   await disconnectDB();
});