/** @OnlyCurrentDoc */
// Route two answers in a three-section Google Form. Open the script from the form.
// Walkthrough: https://bulldo.gs/jump-to-a-section-based-on-an-answer-in-google-forms/
function setBranching() {
  const questionTitle = 'How will you join?';
  const routes = [
    { answer: 'In person', section: 'In-person arrival' },
    { answer: 'Online', section: 'Online joining instructions' },
  ];
  const form = FormApp.getActiveForm();
  if (!form) throw new Error('Open Apps Script from the form you want to configure.');
  if (form.isQuiz()) throw new Error('Use a regular form to preserve quiz grading.');

  const type = FormApp.ItemType;
  const matching = form.getItems(type.MULTIPLE_CHOICE).filter(item => item.getTitle() === questionTitle);
  const sections = form.getItems(type.PAGE_BREAK).map(item => item.asPageBreakItem());
  if (matching.length !== 1 || sections.length !== 2 ||
      sections.some((section, i) => section.getTitle() !== routes[i].section)) {
    throw new Error('Check the question title and the two branch section titles and order.');
  }
  const question = matching[0].asMultipleChoiceItem();
  const labels = question.getChoices().map(choice => choice.getValue());
  if (question.getIndex() >= sections[0].getIndex() || !question.isRequired() ||
      question.hasOtherOption() || labels.length !== 2 ||
      !routes.every(route => labels.includes(route.answer))) {
    throw new Error('Use the two named answers on one required first-section question, with Other off.');
  }
  for (const item of form.getItems()) {
    if (item.getIndex() >= sections[1].getIndex() || item.getId() === question.getId()) continue;
    let choices = [];
    if (item.getType() === type.MULTIPLE_CHOICE) choices = item.asMultipleChoiceItem().getChoices();
    if (item.getType() === type.LIST) {
      throw new Error('Check dropdown routing manually. This helper cannot inspect dropdown choice navigation.');
    }
    if (choices.some(choice => choice.getPageNavigationType() != null)) {
      throw new Error('Remove other answer-based navigation from the opening and first branch sections.');
    }
  }
  // A break controls the page immediately BEFORE it. End the first branch at this boundary.
  sections[1].setGoToPage(FormApp.PageNavigationType.SUBMIT);
  question.setChoices(labels.map(label => {
    const i = routes.findIndex(route => route.answer === label);
    return question.createChoice(label, sections[i]);
  }));
}
