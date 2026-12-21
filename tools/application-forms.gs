/**
 * Constructive Machines Lab: application forms (PhD and Postdoc).
 *
 * This script fills the two Google Forms linked from the Join page with their questions,
 * so the questions live here as text and can be reviewed and changed like the rest of the site.
 *
 * How to run it (once, and again whenever the questions change):
 *   1. Open https://script.google.com with the Google account that owns the two forms.
 *   2. New project, paste this whole file, save.
 *   3. Choose the function "buildForms" and press Run. Approve the permission prompt
 *      (the script only touches Google Forms in your own account).
 *   4. Open View > Logs to see each form's public link.
 *
 * It refuses to touch a form that already has responses, so applications are never lost.
 * File uploads cannot be created by script; that is why CV, transcripts and portfolio
 * are sent by email (the form's closing message says so).
 */

const APPLY_EMAIL = 'huang@hey.com';
const LAB = 'Constructive Machines Lab';
const SITE_NOTE =
  'National University of Singapore, Department of Civil and Environmental Engineering. ' +
  'Your answers are used only to evaluate your application.';

const DIRECTIONS = [
  'Automated planning for robotic construction',
  'Physics simulation for design and construction',
  'Computational design',
];

const FORMS = [
  {
    id: '1ALyMffgaKwBkrqBBJtL7xtfodC0tkIeFYOHRr1-mz7E',
    title: 'PhD Application · ' + LAB,
    subject: 'PhD Application - Your Name',
    background: function (form) {
      text(form, 'Current or most recent university', '', true);
      text(form, 'Degree programme and (expected) graduation date', 'For example: MSc Robotics, June 2027', true);
      choice(form, 'Highest degree you hold or are completing', ["Bachelor's", "Master's"], true, true);
      text(form, 'Earliest possible start date', 'For example: August 2027', true);
    },
  },
  {
    id: '1YlA9QDGy2pqlDr8jKiXB8BVw4lOYYNXSV61MU8Tvk4I',
    title: 'Postdoc Application · ' + LAB,
    subject: 'Postdoc Application - Your Name',
    background: function (form) {
      text(form, 'Current position and institution', '', true);
      text(form, 'PhD institution, field and (expected) completion date', 'For example: ETH Zurich, Computer Science, March 2027', true);
      text(form, 'PhD thesis title', '', true);
      text(form, 'Earliest possible start date', 'For example: August 2027', true);
    },
  },
];

function buildForms() {
  FORMS.forEach(build);
}

function build(spec) {
  const form = FormApp.openById(spec.id);
  if (form.getResponses().length > 0) {
    throw new Error('"' + form.getTitle() + '" already has responses. Edit it by hand, or export the responses first.');
  }
  form.getItems().forEach(function (item) {
    form.deleteItem(item);
  });

  form.setTitle(spec.title);
  form.setDescription(
    'Thank you for your interest in the ' + LAB + '. This form is step 1 of 2.\n\n' +
      'Step 2: after submitting, email ' + APPLY_EMAIL + ' with the subject line "' + spec.subject + '" ' +
      'and attach, as PDF files: your CV (including selected publications, if any), transcripts of your ' +
      'previous degrees (unofficial is fine) and a portfolio of previous projects (if any).\n\n' + SITE_NOTE
  );
  form.setConfirmationMessage(
    'Thank you, your form has been received.\n\n' +
      'One step left: email ' + APPLY_EMAIL + ' with the subject line "' + spec.subject + '" ' +
      '(with your own name) and attach your CV, transcripts and portfolio as PDF files.\n\n' +
      'Due to the large volume of requests, we can only respond to applicants who are considered for interviews.'
  );
  form.setProgressBar(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);

  form.addSectionHeaderItem().setTitle('About you');
  text(form, 'Full name', '', true);
  form
    .addTextItem()
    .setTitle('Email address')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().setHelpText('Please enter a valid email address.').build());
  text(form, 'Country or region of residence', '', false);
  spec.background(form);

  form.addSectionHeaderItem().setTitle('Research');
  form
    .addCheckboxItem()
    .setTitle('Which research directions excite you the most?')
    .setChoiceValues(DIRECTIONS)
    .showOtherOption(true)
    .setRequired(true);
  paragraph(
    form,
    'Statement of research interests and career goals',
    'Brief (about 300 to 500 words). Please indicate why you think you are a good fit for the group ' +
      'and which research directions excite you the most.',
    true
  );
  paragraph(form, 'Selected publications', 'If any. Titles with links are enough.', false);
  paragraph(form, 'Links', 'Personal website, Google Scholar, GitHub, online portfolio (if any). One per line.', false);

  form.addSectionHeaderItem().setTitle('References');
  paragraph(
    form,
    'Contact information of 2 to 3 references',
    'For each: name, position, institution, email address and how they know you. We contact references only for shortlisted applicants.',
    true
  );

  form.addSectionHeaderItem().setTitle('Anything else');
  text(form, 'How did you hear about this position?', '', false);
  paragraph(form, 'Anything else you would like us to know', '', false);

  // Forms created through Drive start unpublished; make this one public and open.
  try {
    if (typeof form.setPublished === 'function') form.setPublished(true);
    form.setAcceptingResponses(true);
  } catch (error) {
    Logger.log('Could not publish "' + spec.title + '" automatically. Open the form and press Publish. (' + error + ')');
  }
  Logger.log(spec.title + '\n  public link: ' + form.getPublishedUrl() + '\n  edit link:   ' + form.getEditUrl());
}

function text(form, title, help, required) {
  const item = form.addTextItem().setTitle(title).setRequired(required);
  if (help) item.setHelpText(help);
  return item;
}

function paragraph(form, title, help, required) {
  const item = form.addParagraphTextItem().setTitle(title).setRequired(required);
  if (help) item.setHelpText(help);
  return item;
}

function choice(form, title, values, other, required) {
  return form.addMultipleChoiceItem().setTitle(title).setChoiceValues(values).showOtherOption(other).setRequired(required);
}
