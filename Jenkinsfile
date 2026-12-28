pipeline {
    agent any
    tools { nodejs 'node24' }
    stages {
        stage('Install') { steps { sh 'npm ci' } }
        stage('Lint')    { steps { sh 'npm run lint' } }
        stage('Test')    { steps { sh 'npm test' } }
        stage('SAST') {
            steps {
                sh 'tar --exclude=node_modules --exclude=.git -cf - . | docker run --rm -i semgrep/semgrep:1.188.0 sh -c "mkdir /tmp/code && cd /tmp/code && tar -xf - && semgrep scan --config p/javascript --config p/nodejs --error --metrics=off"'
            }
        }
        stage('Build image') {
            steps { sh 'docker build -t techno-systems:${GIT_COMMIT} .' }
        }
        stage('Scan image') {
            steps {
                sh 'docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache aquasec/trivy:0.77.0 image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 techno-systems:${GIT_COMMIT}'
            }
        }
        stage('Deploy') {
            when { branch 'main' }
                steps {
                    sh '''
                        export KUBECONFIG="$WORKSPACE/kubeconfig"
                        kind get kubeconfig --name techno-systems --internal > "$KUBECONFIG"
                        kind load docker-image techno-systems:$GIT_COMMIT --name techno-systems
                        kubectl kustomize k8s/overlays/local | sed "s/techno-systems:local/techno-systems:$GIT_COMMIT/" | kubectl apply -f -
                        kubectl rollout status deployment/techno-systems --timeout=120s
                    '''
                }
        }
    }
}