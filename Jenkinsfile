pipeline {
    agent any
    tools { nodejs 'node24' }
    stages {
        stage('Install') { steps { sh 'npm ci' } }
        stage('Lint')    { steps { sh 'npm run lint' } }
        stage('Test')    { steps { sh 'npm test' } }
        stage('Build image') {
            steps { sh 'docker build -t techno-systems:${GIT_COMMIT} .' }
        }
    }
}