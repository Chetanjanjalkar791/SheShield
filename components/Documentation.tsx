import React, { useState } from 'react';

export const Documentation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'specs' | 'code'>('code');

  return (
    <div className="p-4 bg-white h-full overflow-y-auto pb-24">
      <div className="border-b border-gray-200 pb-4 mb-4">
        <h2 className="text-2xl font-bold text-gray-800">SheShield Developer</h2>
        <div className="flex space-x-4 mt-4">
          <button 
            onClick={() => setActiveTab('code')}
            className={`pb-2 text-sm font-medium ${activeTab === 'code' ? 'text-pink-600 border-b-2 border-pink-600' : 'text-gray-500'}`}
          >
            Flutter Code Export
          </button>
          <button 
             onClick={() => setActiveTab('specs')}
             className={`pb-2 text-sm font-medium ${activeTab === 'specs' ? 'text-pink-600 border-b-2 border-pink-600' : 'text-gray-500'}`}
          >
            System Specs
          </button>
        </div>
      </div>

      {activeTab === 'specs' ? (
        <div className="space-y-6">
           <section>
            <h3 className="text-lg font-bold text-pink-700 mb-2">1. System Architecture</h3>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 font-mono text-xs overflow-x-auto whitespace-pre">
{`[Sensors] --> [Context-Aware AI (TFLite)] --> [Trigger Logic]
                                            |
                                            v
[Flutter UI] <--> [Bloc/Provider] <--> [Service Layer]
                                            |
                                            v
                                  [Firebase Backend]`}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-8">
           <div className="bg-blue-50 p-3 text-xs text-blue-800 rounded mb-4">
             Copy these files into your Flutter `lib/` directory to enable native background capabilities.
           </div>

           {/* MODULE 1 */}
           <section>
             <h3 className="font-bold text-gray-800 mb-2">1. Background Sensor Service</h3>
             <p className="text-xs text-gray-500 mb-2">File: <code>lib/services/background_sensor_service.dart</code></p>
             <div className="relative group">
               <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono overflow-x-auto">
{`import 'dart:async';
import 'dart:ui';
import 'package:flutter_background_service/flutter_background_service.dart';
import 'package:sensors_plus/sensors_plus.dart';
import 'package:flutter/material.dart';

class BackgroundSensorService {
  static Future<void> initialize() async {
    final service = FlutterBackgroundService();
    await service.configure(
      androidConfiguration: AndroidConfiguration(
        onStart: onStart,
        autoStart: true,
        isForegroundMode: true,
        notificationChannelId: 'sheshield_alert',
        initialNotificationTitle: 'SheShield Active',
        initialNotificationContent: 'Monitoring for safety triggers...',
      ),
      iosConfiguration: IosConfiguration(
        autoStart: true,
        onForeground: onStart,
      ),
    );
    service.startService();
  }

  @pragma('vm:entry-point')
  static void onStart(ServiceInstance service) {
    DartPluginRegistrant.ensureInitialized();
    
    // SHAKE DETECTION CONFIG
    double shakeThreshold = 15.0;
    
    accelerometerEvents.listen((AccelerometerEvent event) {
      // 1. Shake Detection Logic
      if (event.x.abs() > shakeThreshold || 
          event.y.abs() > shakeThreshold || 
          event.z.abs() > shakeThreshold) {
         
         // Debounce logic should be added here in prod
         service.invoke('trigger_sos');
         print("CRITICAL: Shake Detected!");
      }
      
      // 2. Fall Detection Logic (Simplified)
      // Detect Free Fall (near 0G) followed by Impact (>2G)
      double magnitude = event.x*event.x + event.y*event.y + event.z*event.z; // squared
      if (magnitude < 4.0) { // < 2G approx squared
         // Store potential fall state and check next events for spike
         // If impact > 25.0 within 1s -> service.invoke('trigger_sos');
      }
    });
  }
}`}
               </pre>
             </div>
           </section>

           {/* MODULE 2 */}
           <section>
             <h3 className="font-bold text-gray-800 mb-2">2. Audio Trigger Service</h3>
             <p className="text-xs text-gray-500 mb-2">File: <code>lib/services/audio_trigger_service.dart</code></p>
             <div className="relative group">
               <pre className="bg-gray-900 text-blue-300 p-4 rounded-lg text-xs font-mono overflow-x-auto">
{`import 'package:speech_to_text/speech_to_text.dart';

class AudioTriggerService {
  final SpeechToText _speech = SpeechToText();
  Function? onTrigger;
  bool _isListening = false;

  Future<void> init(Function triggerCallback) async {
    bool available = await _speech.initialize(
      onStatus: (status) => print('Speech Status: $status'),
      onError: (error) => print('Speech Error: $error'),
    );

    if (available) {
      onTrigger = triggerCallback;
      _startListening();
    }
  }

  void _startListening() {
    _speech.listen(
      onResult: (result) {
        String words = result.recognizedWords.toLowerCase();
        // Keywords: Help, Bachao (Hindi), Save Me
        if (words.contains('help') || 
            words.contains('bachao') || 
            words.contains('save me')) {
          
          if (onTrigger != null) onTrigger!();
        }
      },
      listenFor: Duration(minutes: 5), // Long duration for bg simulation
      pauseFor: Duration(seconds: 5),
      partialResults: true,
      cancelOnError: false,
      listenMode: ListenMode.dictation,
    );
  }
}`}
               </pre>
             </div>
           </section>

           {/* MODULE 3 */}
           <section>
             <h3 className="font-bold text-gray-800 mb-2">3. Main Integration</h3>
             <p className="text-xs text-gray-500 mb-2">File: <code>lib/main.dart</code></p>
             <div className="relative group">
               <pre className="bg-gray-900 text-pink-300 p-4 rounded-lg text-xs font-mono overflow-x-auto">
{`import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';
import 'services/background_sensor_service.dart';
import 'services/audio_trigger_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // 1. Initialize Background Service
  await BackgroundSensorService.initialize();
  
  runApp(MyApp());
}

class MyApp extends StatefulWidget {
  @override
  _MyAppState createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  final AudioTriggerService _audioService = AudioTriggerService();

  @override
  void initState() {
    super.initState();
    _requestPermissions();
  }

  Future<void> _requestPermissions() async {
    await [
      Permission.microphone,
      Permission.sensors,
      Permission.locationAlways,
      Permission.notification,
    ].request();
    
    // 2. Initialize Audio Trigger after permission
    _audioService.init(triggerSOS);
  }

  void triggerSOS() {
    print("🚨 SOS ACTIVATED - SENDING SMS 🚨");
    // Add SMS/Call logic here
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(backgroundColor: Colors.red, content: Text("SOS TRIGGERED!"))
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        body: Center(child: Text("SheShield Active")),
      ),
    );
  }
}`}
               </pre>
             </div>
           </section>
        </div>
      )}
    </div>
  );
};