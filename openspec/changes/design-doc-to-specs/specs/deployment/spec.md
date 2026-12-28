# Spec Delta

## Purpose

Defines the delivery pipeline: how pushes and pull requests build, validate,
and publish the app to GitHub Pages, and the base-path convention that keeps
deep links working on project Pages.

## ADDED Requirements

### Requirement: Production pipeline
Every push to the main branch SHALL install dependencies, run the tests,
build the app, and publish it to GitHub Pages through GitHub Actions.

#### Scenario: Push to main
- **WHEN** a commit is pushed to the main branch
- **THEN** the workflow tests, builds, and deploys the app to GitHub Pages

### Requirement: Base path convention
The build base path SHALL match the repository name, because project Pages
serves the site from `https://<owner>.github.io/<repo>/`. If a custom domain
is configured, the base path SHALL return to the root.

#### Scenario: Project Pages URL
- **WHEN** the app is built for a repository named `tai-chi`
- **THEN** assets and routes resolve under the `/tai-chi/` base path

### Requirement: Pull request previews
Pull requests from the same repository SHALL deploy a preview after tests
and build pass. Pull requests from forks SHALL NOT deploy a preview.

#### Scenario: Same-repository PR
- **WHEN** a same-repository pull request passes tests and build
- **THEN** a preview deployment of the changes is published

#### Scenario: Fork PR
- **WHEN** a pull request comes from a fork
- **THEN** tests and build run but no preview is deployed

### Requirement: Spec validation gate
Pull requests SHALL be validated against the OpenSpec specs. While
unarchived changes exist, a dedicated archive gate check SHALL remain
pending, blocking the merge without failing the CI run.

#### Scenario: Unarchived change
- **WHEN** a pull request contains unarchived OpenSpec changes
- **THEN** the archive gate check stays pending until the changes are
  archived, and the CI run itself does not fail

#### Scenario: Archived state
- **WHEN** no unarchived changes exist
- **THEN** the archive gate check reports success
