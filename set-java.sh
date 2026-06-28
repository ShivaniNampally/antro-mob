#!/bin/bash
export JAVA_HOME=/usr/local/Cellar/openjdk@17/17.0.16/libexec/openjdk.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH
echo "Java version:"
java -version
echo "JAVA_HOME: $JAVA_HOME"
