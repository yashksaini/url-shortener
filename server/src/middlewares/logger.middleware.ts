import path from "path";
import fs from "fs";
import morgan from "morgan";

const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const accessLogStream = fs.createWriteStream(path.join(logsDir, "access.log"), {
  flags: "a",
});

export const loggerMiddleware = morgan(
  ":date[iso] :method :status :url  :response-time ms",
);

export const fileLoggerMiddleware = morgan(
  ":date[iso] :method :status :url  :response-time ms",
  { stream: accessLogStream },
);
