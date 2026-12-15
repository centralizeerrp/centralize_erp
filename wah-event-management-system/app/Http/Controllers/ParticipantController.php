<?php



namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Participant;


class ParticipantController extends Controller
{

    
    public function create($request){
        // Validate the form data
        $request->validate([
            'first_name' => 'required|string',
            'middle_initial' => 'nullable|string',
            'last_name' => 'required|string',
            'suffix' => 'nullable|string',
            'designation' => 'required|string',
            'age'  => 'required|integer',
        
            'email' => 'required|email',
            'gender' => 'required|string',
            'mobile_number' => 'required|string',
        ]);

        // Check if the participant with the given email and name already exists
        $participant = Participant::where('email', $request->input('email'))
                                ->where('first_name', $request->input('first_name'))
                                ->where('last_name', $request->input('last_name'))
                                ->first();

        // If participant exists, return the existing participant
         if ($participant) {
            return $participant;
        }
        
        // Create a new participant record
        $participant = Participant::create([
            'first_name' => $request->input('first_name'),
            'middle_initial' => $request->input('middle_initial'),
            'last_name' => $request->input('last_name'),
            'suffix' => $request->input('suffix'),
            'designation' => $request->input('designation'),
            'age' => $request->input('age'),
        
            'email' => $request->input('email'),
            'gender' => $request->input('gender'),
            'mobile_number' => $request->input('mobile_number'),
        ]);
        
        return $participant;
    }

    // Update participant details
    public function update(Request $request, $id)
    {
        \Log::info($request->all());
        // Validate the participant update form inputs
        $request->validate([
            'first_name' => 'required|string',
            'middle_initial' => 'string|nullable',
            'last_name' => 'required|string',
            'suffix' => 'string|nullable',
            'designation' => 'required|string',
            'age' => 'required|integer',
            'email' => 'required|email|unique:participants,email,' . $id,
            'gender' => 'required|string',
            'mobile_number' => 'required|string',  

            
            // Add more validation rules as needed
        ]);


        // Find the participant by ID
        $participant = Participant::findOrFail($id);

        // Update participant record
        $participant->update([
            'first_name' => $request->input('first_name'),
            'middle_initial' => $request->input('middle_initial'),
            'last_name' => $request->input('last_name'),
            'suffix' => $request->input('suffix'),
            'designation' => $request->input('designation'),
            'age' => $request->input('age'),
            'email' => $request->input('email'),
            'gender' => $request->input('gender'),
            'mobile_number' => $request->input('mobile_number'),
            // Add more participant details as needed
        ]);

        return back()->with('success', 'Participant updated successfully.');
    }

    // Delete participant
    public function destroy($id)
    {
        // Find the participant by ID
        $participant = Participant::findOrFail($id);
   
        // Delete the participant
        $participant->delete();

        return back()->with('success', 'Participant deleted successfully.');
    }

}
 