declare module "ffprobe-static" {
  const ffprobe: {
    path: string;
    [key: string]: unknown;
  };
  export default ffprobe;
}
