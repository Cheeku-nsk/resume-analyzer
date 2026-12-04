import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import FileUploader from "~/components/FileUploader";
import Navbar from "~/components/Navbar";
import { convertPdfToImage } from "~/lib/pdf2img";
import { usePuterStore } from "~/lib/puter";
import { generateUUID } from "~/lib/utils";
import { prepareInstructions } from "../../constants";

const Upload = () => {
  const {fs, ai, kv} = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [file, setFile] = useState<File | null>(null)

  const handleFileSelect = (file: File | null) => {
    setFile(file);
  }

  const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
  }: {
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
  }) => {
    setIsProcessing(true);
    setStatusText("Uploading the file...");

    try {
      const uploadedFile = await fs.upload([file]);
      if (!uploadedFile) throw new Error("Failed to upload the resume PDF");

      setStatusText("Converting into image...");
      const imageFile = await convertPdfToImage(file);
      if (!imageFile.file) {
        throw new Error(
          `Failed to convert PDF to image${imageFile.error ? `: ${imageFile.error}` : ""}`
        );
      }

      setStatusText("Uploading the image...");
      const uploadedImage = await fs.upload([imageFile.file]);
      if (!uploadedImage) throw new Error("Failed to upload the resume image");

      const uuid = generateUUID();
      const data = {
        id: uuid,
        resumePath: uploadedFile.path,
        imagePath: uploadedImage.path,
        companyName,
        jobTitle,
        jobDescription,
        feedback: null as Feedback | null,
      };

      setStatusText("Preparing data...");
      const initialSaveSucceeded = await kv.set(
        `resume:${uuid}`,
        JSON.stringify(data)
      );
      if (!initialSaveSucceeded) {
        throw new Error("Failed to save the uploaded resume data");
      }

      setStatusText("Analyzing...");
      const analysis = await ai.feedback(
        uploadedFile.path,
        prepareInstructions({ jobTitle, jobDescription })
      );
      if (!analysis) throw new Error("Failed to analyze the resume");

      const content = analysis.message.content;
      const feedbackText =
        typeof content === "string" ? content : content[0]?.text;
      if (!feedbackText) {
        throw new Error("The AI returned empty resume feedback");
      }

      data.feedback = JSON.parse(feedbackText) as Feedback;
      const finalSaveSucceeded = await kv.set(
        `resume:${uuid}`,
        JSON.stringify(data)
      );
      if (!finalSaveSucceeded) {
        throw new Error("Failed to save the resume analysis");
      }

      setStatusText("Analysis complete, redirecting...");
      navigate(`/resume/${uuid}`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : "An unexpected error occurred during resume analysis";
      setStatusText(`Error: ${message}`);
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget.closest('form')
    if(!form) return;
    const formData = new FormData(form);

    const companyName = formData.get('company-name') as string
    const jobTitle = formData.get('job-title') as string
    const jobDescription = formData.get('job-description') as string

    if(!file) return;

    handleAnalyze({companyName, jobDescription, jobTitle, file});   
    
  }
    
  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      <Navbar />

      <section className="main-section">
        <div className="page-heading py-16">
            <h1>Get a smart feedback for your dream job</h1>
            {isProcessing ? (
                <>
                    <h2>{statusText}</h2>
                    <img src="/images/resume-scan.gif" className="w-full" />
                </>
            ) : (
                <h2>Drop your resume for an ATS score and improvement tips</h2>
            )}

            {!isProcessing && (
                <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
                    <div className="form-div">
                        <label htmlFor="company-name">Company Name</label>
                        <input type="text" name="company-name" placeholder="Company Name" id="company-name"/>
                    </div>

                    <div className="form-div">
                        <label htmlFor="job-title">Job Title</label>
                        <input type="text" name="job-title" placeholder="Job Title" id="job-title"/>
                    </div>

                    <div className="form-div">
                        <label htmlFor="job-description">Job Description</label>
                        <textarea rows={5} name="job-description" placeholder="Job Description" id="job-description"/>
                    </div>

                    <div className="form-div">
                        <label htmlFor="uploader">Upload Resume</label>
                        <FileUploader onFileSelect={handleFileSelect}/>
                    </div>

                    <button className="primary-button" type="submit">
                        Analyze Resume
                    </button>
                </form>
            )}
        </div>
      </section>
    </main>
  );
};

export default Upload;


