
import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiPlay, FiSend, FiExternalLink } from "react-icons/fi";
import Button from "../common/Button";
import AIResponse from "../common/AIResponse";
import ExecutionStatusBadge from "./ExecutionStatusBadge";
import TestCaseResults from "./TestCaseResults";
import executionService from "../../services/executionService";
import AchievementPopup from "../achievements/AchievementPopup";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

const ExecutionPanel = ({ problem, editorState }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);

  const [aiExplanation, setAiExplanation] = useState("");
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [submittedCode, setSubmittedCode] = useState(null);

  const canExecute = editorState?.code?.trim().length > 0;

  // Run Code
  const handleRun = async () => {
    if (!canExecute) {
      toast.error("Write some code first");
      return;
    }

    setIsRunning(true);
    setSubmitResult(null);
    setAiExplanation("");

    try {
      const result = await executionService.runCode({
        problemId: problem._id,
        language: editorState.language,
        code: editorState.code,
      });

      setRunResult(result);

      if (result.status === "Accepted") {
        toast.success(
          `All ${result.total} visible test case${
            result.total === 1 ? "" : "s"
          } passed`
        );
      } else {
        toast.error(result.status);
      }
    } catch (err) {
      toast.error(err.message || "Run failed");
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Code
  const handleSubmit = async () => {
    if (!canExecute) {
      toast.error("Write some code first");
      return;
    }

    setIsSubmitting(true);
    setRunResult(null);
    setSubmitResult(null);
    setAiExplanation("");

    const currentCode = {
      language: editorState.language,
      code: editorState.code,
    };

    try {
      const result = await executionService.submitCode({
        problemId: problem._id,
        language: currentCode.language,
        code: currentCode.code,
      });

      setSubmittedCode(currentCode);
      setSubmitResult(result);

      if (result.status === "Accepted") {
        toast.success(
          result.newlySolved
            ? "Accepted — first time solving this one!"
            : "Accepted"
        );

        if (result.unlockedAchievements?.length > 0) {
          setTimeout(() => {
            result.unlockedAchievements.forEach((achievement) => {
              toast.success(
                `${achievement.icon} Achievement Unlocked!\n${achievement.title}`,
                {
                  duration: 5000,
                }
              );
            });
          }, 500);
        }
      } else {
        toast.error(
          `${result.status} — ${result.passed}/${result.total} test cases passed`
        );
      }
    } catch (err) {
      toast.error(err.message || "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // AI Wrong Answer Explanation
  const explainWrongAnswer = async () => {
    if (!submittedCode?.code?.trim()) {
      toast.error("Submit your code first");
      return;
    }

    try {
      setLoadingExplanation(true);
      setAiExplanation("");

      const res = await axios.post(`${API}/ai/explain`, {
        problemTitle: problem.title,
        problemDescription: problem.description,
        language: submittedCode.language,
        userCode: submittedCode.code,
      });

      setAiExplanation(res.data.explanation);
    } catch (err) {
      toast.error("AI explanation failed");
    } finally {
      setLoadingExplanation(false);
    }
  };

  return (
    <div>
      {/* Run and Submit Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={handleRun}
          isLoading={isRunning}
          disabled={isSubmitting || loadingExplanation}
        >
          <FiPlay size={14} /> Run
        </Button>

        <Button
          onClick={handleSubmit}
          isLoading={isSubmitting}
          disabled={isRunning || loadingExplanation}
        >
          <FiSend size={14} /> Submit
        </Button>

        {(isRunning || isSubmitting) && (
          <span className="font-body text-xs text-ink-800/50 dark:text-paper-100/50">
            Sending to Judge0 and waiting for results...
          </span>
        )}
      </div>

      {/* Run Results */}
      {runResult && !isRunning && (
        <TestCaseResults results={runResult.results} />
      )}

      {/* Submission Results */}
      {submitResult && !isSubmitting && (
        <div className="card mt-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ExecutionStatusBadge
                status={submitResult.status}
                size="lg"
              />

              <span className="font-mono text-sm text-ink-800/60 dark:text-paper-100/60">
                {submitResult.passed}/{submitResult.total} test cases passed
              </span>
            </div>

            <Link
              to={`/submissions/${submitResult.submissionId}`}
              className="flex items-center gap-1 font-body text-xs font-medium text-duel-500 hover:underline"
            >
              View full submission <FiExternalLink size={12} />
            </Link>
          </div>

          {/* Runtime and Memory */}
          <div className="mt-3 flex gap-4 font-mono text-xs text-ink-800/50 dark:text-paper-100/50">
            {submitResult.runtimeMs != null && (
              <span>
                Runtime: {submitResult.runtimeMs} ms
              </span>
            )}

            {submitResult.memoryKb != null && (
              <span>
                Memory: {Math.round(submitResult.memoryKb / 1024)} MB
              </span>
            )}
          </div>

          {/* Test Case Results */}
          {submitResult.visibleResults?.length > 0 && (
            <TestCaseResults
              results={submitResult.visibleResults}
              hiddenSummary={submitResult.hiddenSummary}
            />
          )}

          {/* Explain Wrong Answer */}
          {submitResult.status !== "Accepted" && (
            <div className="mt-4">
              <Button
                variant="secondary"
                onClick={explainWrongAnswer}
                isLoading={loadingExplanation}
                disabled={loadingExplanation}
              >
                🤖 Explain Wrong Answer
              </Button>

              {loadingExplanation && (
                <p className="mt-3 text-sm text-purple-500">
                  AI is analyzing your code. Please wait...
                </p>
              )}

              <AIResponse
                title="🤖 AI Explanation"
                content={aiExplanation}
              />
            </div>
          )}
        </div>
      )}

      {/* Achievement Popup */}
      <AchievementPopup
        achievements={submitResult?.unlockedAchievements || []}
      />
    </div>
  );
};

export default ExecutionPanel;
