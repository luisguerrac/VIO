import { useState, useRef, useEffect } from "react";
import { explainPage, generateQuiz, generateSpeech } from "@/services/gemini";
import { Play, Pause, BookOpen, BrainCircuit, Loader2, Volume2, RefreshCw, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface AiToolsProps {
  file: File | null;
  pageNumber: number;
}

export function AiTools({ file, pageNumber }: AiToolsProps) {
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);

  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quiz, setQuiz] = useState<any[] | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setExplanation(null);
    setQuiz(null);
    setAudioUrl(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [pageNumber, file]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const createWavBlob = (base64: string, sampleRate: number = 24000): Blob => {
    const binaryString = window.atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const buffer = new ArrayBuffer(44 + bytes.length);
    const view = new DataView(buffer);
    const writeString = (v: DataView, o: number, s: string) => {
      for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
    };
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + bytes.length, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, bytes.length, true);
    new Uint8Array(buffer, 44).set(bytes);
    return new Blob([buffer], { type: 'audio/wav' });
  };

  const handleExplain = async () => {
    if (!file) return;
    setIsExplaining(true);
    setExplanation(null);
    setAudioUrl(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await explainPage(base64, pageNumber);
      setExplanation(result);
    } catch (error) {
      console.error(error);
      setExplanation("Error al generar la explicación.");
    } finally {
      setIsExplaining(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!file) return;
    setIsGeneratingQuiz(true);
    setQuiz(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await generateQuiz(base64, pageNumber);
      setQuiz(result);
    } catch (error) {
      console.error(error);
      setQuiz([]);
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handlePlayAudio = async () => {
    if (!explanation) return;
    if (audioUrl) {
      if (isPlaying) { audioRef.current?.pause(); setIsPlaying(false); }
      else { audioRef.current?.play(); setIsPlaying(true); }
      return;
    }
    setIsGeneratingAudio(true);
    try {
      const inlineData = await generateSpeech(explanation);
      if (inlineData) {
        let url = inlineData.mimeType.includes('pcm')
          ? URL.createObjectURL(createWavBlob(inlineData.data))
          : `data:${inlineData.mimeType};base64,${inlineData.data}`;
        setAudioUrl(url);
        setTimeout(() => { if (audioRef.current) { audioRef.current.play(); setIsPlaying(true); } }, 100);
      }
    } catch (error) { console.error(error); } finally { setIsGeneratingAudio(false); }
  };

  if (!file) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center', height: '100%', justifyContent: 'center' }}>
        <BrainCircuit style={{ width: '4rem', height: '4rem', color: 'var(--zinc-300)', marginBottom: '1rem', margin: '0 auto' }} />
        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--zinc-800)', marginBottom: '0.5rem' }}>Herramientas de IA</h3>
        <p style={{ color: 'var(--zinc-500)', maxWidth: '20rem', margin: '0 auto' }}>
          Sube un documento PDF para desbloquear explicaciones detalladas, lectura en voz alta y quizzes interactivos.
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ height: '100%' }}>
      <div className="card-header">
        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'var(--zinc-800)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BrainCircuit style={{ width: '1.25rem', height: '1.25rem', color: 'var(--primary)' }} />
          Asistente de Estudio
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--zinc-500)', marginTop: '0.25rem' }}>
          Analizando la página {pageNumber}
        </p>
      </div>

      <div className="card-content">
        <div className="tools-grid">
          <button onClick={handleExplain} disabled={isExplaining || isGeneratingQuiz} className="tool-button explain">
            {isExplaining ? <Loader2 className="animate-spin" style={{ color: 'var(--primary)', marginBottom: '0.5rem' }} /> : <BookOpen style={{ color: 'var(--zinc-600)', marginBottom: '0.5rem' }} />}
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Explicar Página</span>
          </button>

          <button onClick={handleGenerateQuiz} disabled={isGeneratingQuiz || isExplaining} className="tool-button quiz">
            {isGeneratingQuiz ? <Loader2 className="animate-spin" style={{ color: 'var(--emerald)', marginBottom: '0.5rem' }} /> : <BrainCircuit style={{ color: 'var(--zinc-600)', marginBottom: '0.5rem' }} />}
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Generar Quiz</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {explanation && (
            <div className="explanation-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: '600', color: '#312e81', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BookOpen style={{ width: '1rem', height: '1rem' }} />
                  Explicación Detallada
                </h3>
                <button onClick={handlePlayAudio} disabled={isGeneratingAudio} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.75rem', background: 'white', border: '1px solid #c7d2fe', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600', color: '#4338ca', cursor: 'pointer' }}>
                  {isGeneratingAudio ? <Loader2 className="animate-spin" style={{ width: '0.875rem' }} /> : isPlaying ? <Pause style={{ width: '0.875rem' }} /> : <Volume2 style={{ width: '0.875rem' }} />}
                  {isPlaying ? "Pausar" : "Escuchar"}
                </button>
                {audioUrl && <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />}
              </div>
              <div className="prose">
                <ReactMarkdown>{explanation}</ReactMarkdown>
              </div>
            </div>
          )}

          {quiz && quiz.length > 0 && (
            <div className="quiz-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: '600', color: '#064e3b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BrainCircuit style={{ width: '1rem', height: '1rem' }} />
                  Quiz Interactivo
                </h3>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', background: '#d1fae5', color: '#065f46', padding: '0.25rem 0.5rem', borderRadius: '9999px' }}>
                  {currentQuestionIndex + 1} / {quiz.length}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ color: 'var(--zinc-800)', fontWeight: '600', fontSize: '1.125rem' }}>{quiz[currentQuestionIndex].question}</p>
                <div>
                  {quiz[currentQuestionIndex].options.map((option: string, index: number) => {
                    const isCorrect = index === quiz[currentQuestionIndex].correctAnswerIndex;
                    const isSelected = index === selectedAnswer;
                    let cls = "option-button";
                    if (showExplanation) {
                      if (isCorrect) cls += " correct";
                      else if (isSelected) cls += " incorrect";
                      else cls += " dimmed";
                    }
                    return (
                      <button key={index} onClick={() => { setSelectedAnswer(index); setShowExplanation(true); }} disabled={showExplanation} className={cls}>
                        <span>{option}</span>
                        {showExplanation && (isCorrect ? <CheckCircle2 style={{ width: '1.25rem', color: 'var(--emerald)' }} /> : isSelected ? <XCircle style={{ width: '1.25rem', color: 'var(--red)' }} /> : null)}
                      </button>
                    );
                  })}
                </div>

                {showExplanation && (
                  <div style={{ marginTop: '0.5rem', padding: '1rem', background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid #d1fae5', boxShadow: 'var(--shadow-sm)' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--zinc-700)', marginBottom: '1rem' }}>
                      <span style={{ fontWeight: 'bold', color: '#059669', display: 'block', marginBottom: '0.25rem' }}>Explicación:</span>
                      {quiz[currentQuestionIndex].explanation}
                    </p>
                    {currentQuestionIndex < quiz.length - 1 ? (
                      <button onClick={() => { setCurrentQuestionIndex(prev => prev + 1); setSelectedAnswer(null); setShowExplanation(false); }} className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        Siguiente Pregunta <ChevronRight style={{ width: '1rem' }} />
                      </button>
                    ) : (
                      <div style={{ textAlign: 'center' }}>
                        <p style={{ fontWeight: '600', color: '#065f46' }}>¡Has completado el quiz!</p>
                        <button onClick={handleGenerateQuiz} style={{ marginTop: '0.5rem', background: 'none', border: 'none', color: 'var(--emerald)', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', margin: '0.5rem auto 0' }}>
                          <RefreshCw style={{ width: '0.85rem' }} /> Generar otro quiz
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
