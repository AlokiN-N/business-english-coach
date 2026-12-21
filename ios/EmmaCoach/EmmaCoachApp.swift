import SwiftUI

@main
struct EmmaCoachApp: App {
    var body: some Scene {
        WindowGroup {
            CoachWebContainer()
                .ignoresSafeArea()
                .preferredColorScheme(.light)
        }
    }
}
