namespace API.Services
{
    public class FileUpload
    {
        public static async Task<string> Upload(IFormFile file)
        {
            var UploadFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");

            if (!Directory.Exists(UploadFolder))
            {
                Directory.CreateDirectory(UploadFolder);
            }

            var FileName = Guid.NewGuid().ToString()+Path.GetExtension(file.FileName);

            var FilePath = Path.Combine(UploadFolder, FileName);

            await using var stream = new FileStream(FilePath,FileMode.Create);
            await file.CopyToAsync(stream);

            return FileName;
        }
    }
}
