(() => {
  const MAX_LENGTH = 2000;

  const form = document.getElementById('ai-ask-form');
  const questionInput = document.getElementById('question-input');
  const charCount = document.getElementById('char-count');
  const submitBtn = document.getElementById('submit-btn');
  const loadingIndicator = document.getElementById('loading-indicator');
  const errorAlert = document.getElementById('error-alert');
  const answerSection = document.getElementById('answer-section');
  const askedQuestionEl = document.getElementById('asked-question');
  const aiAnswerEl = document.getElementById('ai-answer');

  if (
    !form ||
    !questionInput ||
    !charCount ||
    !submitBtn ||
    !loadingIndicator ||
    !errorAlert ||
    !answerSection ||
    !askedQuestionEl ||
    !aiAnswerEl
  ) {
    return;
  }

  function updateCharCount() {
    const length = questionInput.value.length;
    charCount.textContent = `${length.toLocaleString()} / ${MAX_LENGTH.toLocaleString()}`;
  }

  function showError(message) {
    errorAlert.textContent = message;
    errorAlert.hidden = false;
  }

  function hideError() {
    errorAlert.textContent = '';
    errorAlert.hidden = true;
  }

  function setSubmitting(isSubmitting) {
    submitBtn.disabled = isSubmitting;
    questionInput.disabled = isSubmitting;
    loadingIndicator.hidden = !isSubmitting;
  }

  questionInput.addEventListener('input', updateCharCount);
  updateCharCount();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideError();

    const rawQuestion = questionInput.value;
    const trimmedQuestion = rawQuestion.trim();

    if (trimmedQuestion.length === 0) {
      showError('質問を入力してください。');
      questionInput.focus();
      return;
    }

    if (trimmedQuestion.length > MAX_LENGTH) {
      showError(`質問は${MAX_LENGTH.toLocaleString()}文字以内で入力してください。`);
      questionInput.focus();
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/ai/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: trimmedQuestion }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload || payload.success !== true || !payload.data) {
        const message =
          payload && payload.error && typeof payload.error.message === 'string'
            ? payload.error.message
            : '回答の取得に失敗しました。時間をおいて再度お試しください。';
        showError(message);
        return;
      }

      askedQuestionEl.textContent = payload.data.question;
      aiAnswerEl.textContent = payload.data.answer;
      answerSection.hidden = false;
    } catch (_error) {
      showError('通信エラーが発生しました。ネットワーク接続を確認して再度お試しください。');
    } finally {
      setSubmitting(false);
    }
  });
})();