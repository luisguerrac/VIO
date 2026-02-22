import { useState } from "react";
import { Upload, FileText, BrainCircuit } from "lucide-react";
import { PdfViewer } from "./components/PdfViewer";
import { AiTools } from "./components/AiTools";

function App() {
    const [file, setFile] = useState<File | null>(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [isHovering, setIsHovering] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && selectedFile.type === "application/pdf") {
            setFile(selectedFile);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsHovering(false);
        const selectedFile = e.dataTransfer.files?.[0];
        if (selectedFile && selectedFile.type === "application/pdf") {
            setFile(selectedFile);
        }
    };

    return (
        <div className="app-container">
            {/* Header */}
            <header className="header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ padding: '0.5rem', background: 'var(--primary)', borderRadius: 'var(--radius-md)' }}>
                        <BrainCircuit style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Escuela Clic AI</h1>
                        <p style={{ fontSize: '0.75rem', color: 'var(--zinc-500)', fontWeight: '500' }}>Asistente de Estudio Inteligente</p>
                    </div>
                </div>

                {file && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: 'var(--zinc-100)',
                            padding: '0.3rem 0.75rem',
                            borderRadius: '9999px',
                            border: '1px solid var(--zinc-200)'
                        }}>
                            <FileText style={{ width: '1rem', height: '1rem', color: 'var(--primary)' }} />
                            <span style={{ fontSize: '0.875rem', fontWeight: '500', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {file.name}
                            </span>
                        </div>
                        <button
                            onClick={() => setFile(null)}
                            style={{
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                color: 'var(--zinc-500)',
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer'
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.color = 'var(--red)')}
                            onMouseOut={(e) => (e.currentTarget.style.color = 'var(--zinc-500)')}
                        >
                            Cambiar archivo
                        </button>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="main-content">
                {!file ? (
                    <div className="dropzone-container">
                        <div
                            onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
                            onDragLeave={() => setIsHovering(false)}
                            onDrop={handleDrop}
                            className={`dropzone ${isHovering ? 'is-hovering' : ''}`}
                        >
                            <div className="dropzone-icon">
                                <Upload style={{ width: '2.5rem', height: '2.5rem' }} />
                            </div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.75rem' }}>Sustituye el estudio tradicional</h2>
                            <p style={{ color: 'var(--zinc-500)', marginBottom: '2rem', maxWidth: '24rem' }}>
                                Sube tu PDF para recibir explicaciones paso a paso, practicar con quizzes y escuchar el contenido en voz alta.
                            </p>

                            <label style={{ cursor: 'pointer' }}>
                                <span className="btn-primary">
                                    Seleccionar PDF
                                </span>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                            </label>

                            <p style={{ fontSize: '0.75rem', color: 'var(--zinc-400)', marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <FileText style={{ width: '0.85rem', height: '0.85rem' }} />
                                Solo archivos PDF compatibles
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="flex-3" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <PdfViewer
                                file={file}
                                pageNumber={pageNumber}
                                setPageNumber={setPageNumber}
                            />
                        </div>
                        <div className="flex-2" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <AiTools
                                file={file}
                                pageNumber={pageNumber}
                            />
                        </div>
                    </>
                )}
            </main>

            {/* Background Gradients */}
            <div className="bg-decor">
                <div className="gradient-blue"></div>
                <div className="gradient-green"></div>
            </div>
        </div>
    );
}

export default App;